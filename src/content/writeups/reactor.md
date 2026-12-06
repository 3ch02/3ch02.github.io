---
title: Reactor
category: Boot2Root
ctf: Hack The Box
date: 2026-11-30
summary: "Next.js 15.0.3 vulnérable à React2Shell (CVE-2025-55182) pour une RCE non authentifiée, latéral via un hash MD5 dans une base SQLite, puis root par un débogueur Node.js --inspect laissé ouvert."
tags:
  - boot2root
  - hack-the-box
  - htb
  - nextjs
  - rce
  - privilege-escalation
lang: fr
draft: false
---

## 1. Énumération

Premier scan des ports et des services :

```bash
nmap -sC -sV <IP>
```

Deux ports ouverts :
- **22/tcp** : SSH (OpenSSH)
- **3000/tcp** : serveur HTTP (Next.js)

![Scan nmap](./images/obsidian/reactor/reactor-01.png)

La page sur `http://<IP>:3000` est une simple interface. En analysant les technologies avec **Wappalyzer**, on identifie **Next.js 15.0.3**.

![Fingerprint Next.js](./images/obsidian/reactor/reactor-02.png)

## 2. Accès initial

Une recherche sur cette version fait apparaître la vulnérabilité **CVE-2025-55182** (surnommée *React2Shell*), notée **CVSS 10.0**. Elle permet une exécution de code à distance non authentifiée sur les applications Next.js/React vulnérables.

Un PoC public permet de vérifier la vulnérabilité avant tout reverse shell. La commande `id` renvoie :

```
uid=999(node) gid=988(node) groups=988(node)
```

Le RCE est confirmé. Un shell interactif est ensuite obtenu sous le compte `node`, puis stabilisé avec un TTY complet.

![Shell node](./images/obsidian/reactor/reactor-03.png)

## 3. Mouvement latéral vers `engineer`

Dans `/opt/reactor-app`, on trouve la base SQLite `reactor.db`.

![Base reactor.db](./images/obsidian/reactor/reactor-04.png)

La commande `strings` révèle la table `users` avec les comptes `engineer` et `admin`, et leurs hashs MD5 :
- `engineer` → `39d97110eafe2a9a68639812cd271e8e`
- `admin` → `a203b22191d744a4e70ada5c101b17b8`

![Table users](./images/obsidian/reactor/reactor-05.png)

Seul le compte `engineer` est ciblé. Son hash est placé dans un fichier, puis cracké avec John the Ripper et la wordlist `rockyou.txt` :

```bash
echo '39d97110eafe2a9a68639812cd271e8e' > hashes.txt
john --format=raw-md5 --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt
```

Le mot de passe est retrouvé (`reactor1`).

![Crack John](./images/obsidian/reactor/reactor-06.png)

Une connexion SSH en tant que `engineer` est établie, puis le **user flag** est récupéré.

![Shell engineer](./images/obsidian/reactor/reactor-07.png)

## 4. Escalade de privilèges

### Analyse

L'inventaire des processus root (`ps auxww | grep "^root\b"`) fait apparaître un processus Node.js suspect, lancé avec `--inspect` :

![Processus root --inspect](./images/obsidian/reactor/reactor-08.png)

`ss -tulnp` confirme que le port **9229** écoute en local uniquement :

![Port 9229 en écoute](./images/obsidian/reactor/reactor-09.png)

### La vulnérabilité

Le flag `--inspect` active le débogueur de Node.js sur le port 9229. Ce débogueur n'exige aucune authentification : tout compte local peut s'y connecter et faire exécuter du JavaScript dans le processus. Comme le processus tourne en **root**, le code s'exécute avec les privilèges root.

La faille vient donc d'un débogueur laissé actif sur un service root, accessible à tous les utilisateurs de la machine.

### Exploitation

Pour exploiter, on se connecte au débogueur, puis on ajoute le bit SUID à `/bin/bash` avec `chmod +s /bin/bash`, et enfin on exécute `bash -p`.

- Se connecter au débogueur :

```bash
node inspect 127.0.0.1:9229
```

Dans la console interactive, entrer la commande suivante :

```javascript
exec("process.mainModule.require('child_process').execSync('chmod +s /bin/bash').toString()")
```

Puis quitter avec `.exit`.

- Exécuter ensuite `bash -p`.

Shell root obtenu, le root flag est récupéré.

## 5. Chaîne d'attaque

1. **Exploitation de React2Shell** (Next.js 15.0.3 vulnérable) : shell sous l'utilisateur `node`.
2. **Mouvement latéral** : la base `reactor.db` contient le hash MD5 de `engineer`, crackable avec rockyou.
3. **Connexion SSH** en tant que `engineer`, récupération du user flag.
4. **Escalade de privilèges** : débogueur Node.js actif sur un processus root, accessible localement.

## 6. Remédiation

- **Application** : mettre à jour Next.js/React vers une version corrigée contre CVE-2025-55182.
- **Base de données** : ne pas stocker de mots de passe en MD5 ; utiliser un hash lent et salé (bcrypt, argon2).
- **Mots de passe** : interdire les mots de passe du dictionnaire.
- **Débogueur** : retirer `--inspect` de la commande de lancement du service en production.
- **Privilèges** : faire tourner le worker Node.js avec un compte dédié, sans droits root.
- **Réseau** : vérifier les ports à l'écoute avec `ss -tulnp` et supprimer les services de débogage inutiles.
