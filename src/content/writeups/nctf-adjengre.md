---
title: "adjengre — séquence de mise en service Modbus (ICS)"
category: "ICS"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Le coffre de maintenance d'un automate Modbus ne s'ouvre pas sur une lecture : il faut rejouer la vraie séquence de commissionnement (clé CRC, permissifs, bloc commande) en une seule connexion."
tags:
  - ics
  - modbus
  - scada
  - crc16
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## adjengre (ICS / Modbus)

**Flag : `NCTF{REDACTED}`**

### Cible
Service Modbus/TCP exposé via un tunnel TLS : `ncat --ssl etc3wrdphicfrj5x.t.ctf.tg 1337`.
Automate réel = **unité 0x11**. L'unité **0x2A** est un miroir figé qui renvoie un faux flag de démo (visible dans `scan_initial.log`) → **leurre**.

### Idée
Le coffre de maintenance ne s'ouvre pas sur une lecture de registre : il faut rejouer la vraie séquence physique de mise en service (`note_commissionnement.md`), dans UNE seule connexion TCP.

### Étapes (unité 0x11)
1. **Serial** regs 302..309 (FC03) = `ADJ-P101-26-0007`.
2. **Clé de contrôle** = `0x5EED XOR CRC16/Modbus(serial)` (poly 0xA001 réfléchi, init 0xFFFF) = **0x0381**.
3. **Permissifs** : coils 2, 3, 20 = 1 (FC05). Clé X2 (coil 20) acceptée 30 s ; interlock relâché quand coil2=coil3=coil20=1 → reg200 = `0x0000`. Ne JAMAIS activer coil 21 (plomb → SIL lock).
4. **Bloc commande** 100..104 (FC16) :
   - 100 = `0xA6D1` ; 101 = `0x0003`
   - 102..103 = float32 IEEE-754 big-endian 13,37 Hz = `0x4155 0xEB85` (mot fort en 102)
   - 104 = `CRC16/Modbus([100..103]=0x2BC4) XOR 0x0381` = **0x2845**
5. **Valider** : FC06 reg105 = `0xC0DE`.
6. **Relire** reg319 jusqu'à `0xF1A6`, puis décoder 320..367 (ASCII, 2 car/reg, fin `0x0000`).

### Résultat
Journal décodé = **`NCTF{REDACTED}`**.

### Pièges
- 3 écritures interdites = verrouillage SIL 20 s (le script n'écrit que dans les zones autorisées).
- Ne pas interroger le miroir 0x2A.
- Adresse Modbus = numéro de registre direct (start 0x0140 = 320, confirmé par le scan).
- Le service est derrière TLS (`ncat --ssl`) : il faut wrapper le socket Modbus dans SSL (cert non vérifié).

Script : `solve.py`.
