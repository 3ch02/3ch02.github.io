---
title: "canfd-ecu-glitch — UDS SecurityAccess et fault injection (CAN-FD)"
category: "IoT"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Une capture CAN-FD et une trace oscillo montrent un glitch de tension qui tronque le LFSR du calcul de clé UDS ; le reverse du binaire ECU rejoue le keystream et déchiffre le flag."
tags:
  - iot
  - automotive
  - canbus
  - uds
  - fault-injection
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## canfd-ecu-glitch

Flag : `NCTF{REDACTED}`

### Fichiers
- `ecu_gateway` : ELF x86-64 stripped, vérificateur UDS SecurityAccess (0x27).
- `canfd_capture.log` : capture CAN-FD (candump), échanges ISO-TP/UDS 7E0↔7E8.
- `voltage_glitch_trace.csv` : trace oscillo (vdd_mv) avec une chute à ~1.4 V.

### 1. Lecture de la capture UDS
- `22 F190` → un flag **leurre** explicite, ignoré.
- `10 02` (session programmation) à t=1.420 s, suivi d'un **glitch de tension** (vdd ~1420 mV à t=1.425 s dans le CSV).
- `27 01`/`27 02` : 2 couples seed/key capturés :
  - seed `1122334455667788` → key `012B1996DE85D967`
  - seed `99AABBCCDDEEFF00` → key `79A391183068ACC5`
- `31 01 F001` routineControl → réponse ISO-TP (len 0x34) : **blob de 48 octets** (flag chiffré).

### 2. Reverse de l'algorithme (`ecu_gateway` fonction @0x1300)
```text
x = seed ^ 0xa73f8120bc4d6e19
poly = 0xd80000000000000d (normal)  |  0x000000000000000d (GLITCHÉ : taps tronqués)
16 × : x = (x<<1) ^ (poly si MSB)        # LFSR Galois 64 bits
2  × : x = (x<<8) ^ TBL[x>>56]           # rounds byte-wise, table @0x2020
```
`main()` accepte une clé **normale OU glitchée** ("Normal Mode" / "FAULT/GLITCHED Mode: LFSR tap truncation").

Simulation Python : les 2 clés capturées valident le **mode glitché** → le glitch de tension a tronqué les taps du LFSR (la vulnérabilité).

### 3. Déchiffrement du flag
Blob F001 = `flag XOR keystream` avec :
- `keystream[0] = 0xa73f8120bc4d6e19` (constante du binaire = « clé OEM maîtresse »),
- `keystream[i+1] = T(keystream[i])`, `T` = 16 pas LFSR normal + 2 rounds table.

La clé est confirmée par le clair connu `NCTF{` sur les premiers octets, puis le blob entier est déchiffré :

```text
NCTF{REDACTED}
```

Script : `solve.py` (joint).
