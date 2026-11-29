---
title: "sqlite-wal — récupération via le journal WAL non checkpointé"
category: "Forensics"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "La valeur d'origine effacée de la base survit dans le journal WAL (write-ahead log) non checkpointé ; décodée en base64 puis XOR, elle donne le flag."
tags:
  - forensics
  - sqlite
  - wal
  - xor
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## Résolution

1. `strings app.db` : la ligne `recovery_token` contient `FBkOHCEtKGsuaQVuMmluPgU2aj0FNmluMSkFajY+BShqLSc=` (valeur d'origine). `strings app.db-wal` : la même ligne a été remplacée par `REDACTED-by-dlp-policy` (mise à jour plus récente, non checkpointée).
2. Décodage base64, puis XOR avec une clé d'un octet (clé devinée par le clair connu `NCTF{`) :

```python
import base64
d = base64.b64decode('FBkOHCEtKGsuaQVuMmluPgU2aj0FNmluMSkFajY+BShqLSc=')
print(bytes(c ^ 0x5a for c in d))
# NCTF{REDACTED}
```

## Pourquoi ça fonctionne

SQLite en mode WAL écrit les modifications dans un journal `-wal` avant de les reporter (checkpoint) dans le fichier principal. Tant que le checkpoint n'a pas eu lieu, l'ancienne **et** la nouvelle valeur coexistent : la donnée « effacée » par la politique DLP est toujours lisible dans le `.db` d'origine. Toujours inspecter les fichiers annexes (`-wal`, `-shm`, `-journal`) en forensics SQLite.
