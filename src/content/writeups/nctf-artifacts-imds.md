---
title: "artifacts-imds — SSRF vers l'IMDS et vol de rôle (famille cloud)"
category: "Cloud"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Une même vulnérabilité sur toute la famille de services *-imds : un endpoint /fetch non filtré atteint le service de métadonnées, vole les identifiants du rôle et lit l'objet privé."
tags:
  - cloud
  - ssrf
  - imds
  - iam
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## artifacts-imds (cloud)

Famille « IMDS » de la plateforme cloud : **même vulnérabilité sur tous les services `*-imds`** (`artifacts`, `backup`, `billing`, `cdn`, `gateway`) ; seule l'instance par équipe change. Chaîne : **SSRF → IMDS → assume-role → lecture d'objet privé**.

**1. SSRF** : la route `GET /fetch?url=` récupère une URL arbitraire sans filtrer l'hôte. On la pointe vers le service de métadonnées de l'instance (`169.254.169.254`).

**2. IMDS → credentials** : lire le rôle attaché
`/fetch?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/backup-role`
→ JSON `{AccessKeyId, SecretAccessKey, Token, ...}`.

**3. Assume-role → objet privé** : le service lit les objets via `GET /objects/<clé>` en présentant le jeton de session du rôle dans l'en-tête `X-Role-Token`. L'objet `flag` n'est servi par aucune route publique mais devient lisible avec ce jeton.

Script générique (toute la famille) :

```bash
./solve.sh http://{host}:{port}
```

Flag : `NCTF{REDACTED}`.

## Pourquoi ça fonctionne

Le « proxy de fetch » est une SSRF assumée dont la seule protection oublie l'adresse de métadonnées `169.254.169.254`. L'IMDS livre les identifiants temporaires du rôle, qui servent de jeton pour lire l'objet privé. Parade : IMDSv2 et blocage des plages de métadonnées côté application.
