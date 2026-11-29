---
title: "format-string-101 — écriture arbitraire via chaîne de format"
category: "Pwn"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Un printf(buf) contrôlé par l'attaquant donne une écriture arbitraire par %n ; on écrase une variable d'authentification avec le nonce lu dans la bannière."
tags:
  - pwn
  - format-string
  - memory-corruption
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## format-string-101 (pwn)

Service « pwn-as-a-service » (un process par connexion TCP). La bannière imprime l'adresse de `auth` (binaire `-no-pie`, `.bss` fixe) et un `nonce` 32 bits tiré au hasard à chaque connexion. On gagne quand `auth == nonce` ; le service lit alors `FLAG` (par équipe, jamais compilé dans le binaire) après avoir vérifié l'effet. Le flag codé en dur `NCTF{REDACTED}` dans `debug_dump()` est un **leurre** (fonction jamais appelée).

Vulnérabilité : `printf(buf)` avec `buf` contrôlé par l'attaquant (chaîne de format), 16 lignes de 256 octets via `fgets`.

Primitive : écriture arbitraire par `%n`. L'offset de `buf[0]` est l'argument printf 6 (`%6$p` → `AAAAAAAA`). Comme `auth` et le `nonce` changent à chaque connexion, on lit la bannière et on construit le payload en direct.

Payload (une seule ligne) : deux écritures 16 bits (`%hn`) qui posent le mot bas puis le mot haut du nonce, puis bourrage jusqu'à l'offset de pile et `p64(&auth)` / `p64(&auth+2)`. À cause du compteur cumulatif de `printf`, `count1 = nonce & 0xffff`, `count2 = (nonce>>16) - count1 (mod 65536)`.

Sortie du service :
```
[*] auth=0x40360c nonce=0x53d66d0b
[+] auth overwritten -- effect verified by the service.
[+] flag: NCTF{REDACTED}
```

Le flag réel (par équipe) est émis par le service live ; il est masqué ici.
