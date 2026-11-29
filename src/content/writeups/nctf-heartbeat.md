---
title: "heartbeat — canal caché par timing (covert timing channel)"
category: "Misc"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Rien n'est caché dans les payloads ni les en-têtes : l'information fuit dans les intervalles entre paquets, bimodaux, décodés comme des bits court/long."
tags:
  - misc
  - network
  - timing-channel
  - pcap
lang: en
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## Heartbeat — covert timing channel

### Recon
`capture.pcap` holds **273 UDP datagrams** 192.0.2.50:48213 → 198.51.100.10:9999.

Every payload is the same banner plus an incrementing counter:
```
agent-hb v1 status=online node=edge-07 seq=0
agent-hb v1 status=online node=edge-07 seq=1
...
```
The only payload variation is the `seq` digit count (why packet lengths are 53/54/55). All other header fields are constant across every packet:
```
ip.id=0x0001  ip.ttl=64  udp.srcport=48213  checksum=0  dsfield=0
```
So nothing is hidden in the payload or headers — the leak is in **packet timing**.

### The channel
The 272 inter-arrival gaps are sharply bimodal:

| gap (s) | count |
|---|---|
| 0.03–0.05 | 125 |
| 0.17–0.19 | 147 |

Threshold at 0.1 s → **short = bit 0, long = bit 1**, MSB-first, 8 bits per byte.

272 bits = 34 bytes of printable ASCII (no other ordering/inversion decodes to text):

```text
NCTF{REDACTED}
```

### Solve
See `solve.py` — extract `frame.time_relative` with tshark, diff consecutive times, threshold, pack bits.
