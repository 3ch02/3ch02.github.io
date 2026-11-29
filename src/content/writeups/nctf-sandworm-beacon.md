---
title: "sandworm-beacon — reverse d'implant et corrélation DGA"
category: "CTI"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Le reverse d'un implant révèle un DGA basé sur splitmix64/xoshiro ; la corrélation avec le passive DNS et la JA4S identifie le bon flux, dont le payload déchiffré donne le flag."
tags:
  - cti
  - malware
  - reverse-engineering
  - dga
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## Sandworm Beacon

## Reverse de `beacon_implant`
- `--fallback` : TXT base64 `eXRjcU...` XOR 0x37 → un flag **leurre** (« sinkhole/honeypot/fake »).
- `--decrypt <soa_serial> <timestamp> <ja4s> <hex>` :
  - seed = ((serial << 32) | (ts / 3600)) XOR FNV-1a64(ja4s)
  - domaine DGA = `%012lx` de (splitmix64(seed) & 0xffffffffffff) + `.cdn-edge-telemetry.org`
  - 4 sorties splitmix64 suivantes = état xoshiro256** ; keystream 8 octets/tour, XOR avec le payload.
- Constantes : JA4S attendu `t13d1516h2_8a6148e74550_deadbeefcafe`, serveur SOA `ntp-core.veles-grid.internal`.

## Corrélation
- SOA de `ntp-core` dans passive_dns (serial quotidien ; à ts=1762964520 → `2026110901`).
- Le seul flux avec JA4S `...deadbeefcafe` est le flow 173, SNI `798965a932e2.cdn-edge-telemetry.org` = domaine DGA recalculé.
- Déchiffrement du `doh_payload` → `NCTF{REDACTED}`.

## Pourquoi ça marche
Le beacon est entièrement déterministe : seed dérivée du SOA serial, du timestamp horaire et de la JA4S, qui pilote un DGA (splitmix64) et le keystream (xoshiro256**). En rejouant ces primitives sur les bonnes valeurs observées dans le passive DNS et la capture TLS, on reconstruit le domaine C2 et on déchiffre le payload exfiltré.
