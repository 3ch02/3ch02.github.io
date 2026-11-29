---
title: "twin-palette — LSB d'index sur une palette PNG jumelle"
category: "Steganography"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Chaque couleur de la palette PNG apparaît deux fois (indices 2k/2k+1) ; le bit de poids faible de l'index de chaque pixel encode le flag, invisible au rendu."
tags:
  - steganography
  - png
  - palette
  - lsb
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## twin-palette

### Résumé
PNG indexé avec palette « jumelle » : chaque couleur RGB apparaît deux fois (indices `2k` / `2k+1`). Le LSB de l'index de chaque pixel encode le flag, invisible une fois rendu en RGB.

### Étapes
1. Parser `mosaic.png` (IHDR 96×64, color type 3, PLTE 256 entrées).
2. Constater que les indices 0–31 forment 16 paires de RGB identiques ; le reste est noir inutilisé.
3. Extraire `index & 1` pour chaque pixel (row-major).
4. Grouper 8 bits MSB-first → `NCTF{REDACTED}`.

### Flag
`NCTF{REDACTED}`

### Pourquoi ça marche
Deux entrées de palette de même couleur sont indiscernables à l'affichage, mais leurs indices diffèrent d'un bit. L'image « normale » cache donc un bit par pixel dans le choix de l'index — un canal invisible que seul l'examen de la donnée indexée (pas du rendu RGB) révèle.
