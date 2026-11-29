---
title: "keygen-me — inversion d'un validateur de licence (base32)"
category: "Reverse Engineering"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Un validateur de licence ELF vérifie 48 symboles base32 par une récurrence ; inversée, elle reconstruit la clé, dont le décodage base32 donne le flag."
tags:
  - reverse-engineering
  - keygen
  - base32
points: 50
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## keygen-me (reverse, 50 pts)

### Cible
`chall` : ELF 64-bit x86-64, PIE, strippé. « ACME license validator » qui accepte exactement une clé de licence, et dont la clé décodée donne le flag.

### Analyse de `main`
1. La clé est lue depuis `argv[1]` (via `strncpy`, 255 octets max) ou stdin (`fgets`), les `\n`/`\r` finaux retirés.
2. Parsing : les `-` sont ignorés (séparateurs). Chaque autre caractère est cherché dans l'alphabet base32 `ABCDEFGHIJKLMNOPQRSTUVWXYZ234567` (@0x2030) via `strchr` → index 0..31 stocké dans `v[]`. Caractère hors alphabet → « invalid ». Il faut **exactement 48** symboles.
3. Validation (boucle @0x1219), avec `table[48]` @0x20c0 :
   ```
   09 16 15 08 1e 07 0b 00 11 0e 1a 15 06 05 01 02
   11 12 13 04 12 1b 01 19 15 0c 12 19 09 15 0d 19
   04 09 02 10 14 14 14 02 10 0d 10 1a 13 17 11 0a
   ```
   - `v[0] == 9` (== table[0])
   - pour `k = 1..47` : `(3*v[k-1] + v[k] + 7*k + 27) mod 32 == table[k]`

### Résolution
Récurrence inversible :
- `v[0] = 9`
- `v[k] = (table[k] - 3*v[k-1] - 7*k - 27) mod 32`

Les 48 valeurs réencodées en base32 donnent la clé, puis base32-decode donne le flag (48 symboles × 5 bits = 240 bits = 30 octets).

### Résultat
- Clé acceptée : `JZBVIRT3NNSXSZZTNZPXG33MOYZWIX3UNAZV643FOJUWC3D5`
- Vérifié : `echo <clé> | ./chall` → `[+] license accepted.`
- base32-decode(clé) = **`NCTF{REDACTED}`**

### Flag
`NCTF{REDACTED}`
