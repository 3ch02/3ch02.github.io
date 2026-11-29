---
title: "spi-eeprom — décodage d'un bus SPI (lecture EEPROM)"
category: "Hardware"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Une capture logique du bus SPI est décodée sur les fronts montants d'horloge ; la ligne MISO d'une commande READ d'EEPROM contient le flag en ASCII."
tags:
  - hardware
  - spi
  - eeprom
  - logic-analyzer
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## spi-eeprom : décodage du bus SPI

## Étapes
1. Le fichier `spi_capture.csv` contient 2400 échantillons avec les colonnes `sample, CS, CLK, MOSI, MISO`.
2. Une seule transaction est présente : CS passe à 0 à l'échantillon 8 et revient à 1 après 280 fronts montants de CLK.
3. Les bits sont lus sur les fronts montants de CLK (mode SPI 0, CPOL=0, CPHA=0), MSB en premier, puis regroupés par 8.
4. MOSI commence par `0x03 0x01 0x00` : commande READ de l'EEPROM suivie d'une adresse 24 bits, puis des zéros.
5. MISO commence par trois octets `0x00` pendant l'envoi de la commande, puis le texte ASCII `NCTF{REDACTED}`.

## Script (décodeur)
```python
import csv, sys
rows = list(csv.DictReader(open(sys.argv[1])))
cur = None; frames = []; prev_clk = 0
for r in rows:
    cs, clk = int(r['CS']), int(r['CLK'])
    mosi, miso = int(r['MOSI']), int(r['MISO'])
    if cs == 0 and cur is None:
        cur = {'mosi': [], 'miso': []}
    if cs == 1 and cur is not None:
        frames.append(cur); cur = None
    if cur is not None and clk == 1 and prev_clk == 0:
        cur['mosi'].append(mosi); cur['miso'].append(miso)
    prev_clk = clk
def tobytes(bits):
    out = []
    for i in range(0, len(bits) - len(bits) % 8, 8):
        v = 0
        for b in bits[i:i+8]: v = (v << 1) | b
        out.append(v)
    return bytes(out)
for f in frames:
    print(tobytes(f['miso']))
```
Exécution : `python3 -I decode.py spi_capture.csv` affiche `b'\x00\x00\x00NCTF{REDACTED}'`.

## Confiance
Le texte ASCII lisible au format `NCTF{...}`, obtenu avec le mode SPI 0 standard et un bourrage cohérent, rend ce résultat très probable. Aucun indice de plateforme n'a été utilisé.
