---
title: "wayback-diff — secret retiré retrouvé par diff d'archives"
category: "OSINT"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Cinq captures HTML d'un même site ; un diff chronologique révèle un commentaire de récupération présent sur une seule, décodé en base64 pour obtenir le flag."
tags:
  - osint
  - wayback
  - diff
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## wayback-diff (osint)

### Énoncé
Cinq captures HTML style Wayback Machine ; un secret a été publié puis retiré. Le décoder donne le flag.

### Approche
Diff chronologique des 5 fichiers `snapshot_2021-*.html`.

### Découverte
Seul `snapshot_2021-03-19.html` contient un commentaire HTML absent avant et après :

```html
<!-- TODO remove before prod: recovery=REDACTED -->
```

Ce commentaire apparaît le 19/03/2021 et disparaît dès le 02/04/2021.

### Décodage
```bash
echo 'REDACTED' | base64 -d
# → NCTF{REDACTED}
```

Le token analytics (`YW5hbHl0aWNzLXNpdGUtaWQtNDQ3MQ==`) présent sur toutes les captures décode en `analytics-site-id-4471` : **leurre**, pas le secret scrubbé.

### Flag
`NCTF{REDACTED}`
