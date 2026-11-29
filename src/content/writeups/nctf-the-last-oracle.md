---
title: "the-last-oracle — attaque de Håstad (RSA broadcast)"
category: "Cryptography"
difficulty: "Hard"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Le même message est chiffré en RSA textbook (e=3) pour trois destinataires : le théorème des restes chinois puis une racine cubique exacte restituent le clair."
tags:
  - cryptography
  - rsa
  - hastad
  - crt
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## the-last-oracle — Håstad broadcast attack

### Énoncé
Un service chiffre exactement le même message pour trois destinataires. Clés RSA différentes, exposant public volontairement petit.

### Analyse
`output.txt` fournit `e=3` et trois destinataires `{n_i, c_i}` où `c_i = m^3 mod n_i` pour un **même** message `m` (RSA textbook, sans padding). C'est le scénario exact de l'attaque de **Håstad / broadcast**.

### Attaque
1. Les modules `n_i` sont deux à deux premiers entre eux.
2. CRT : `M ≡ c_i mod n_i` pour tout i ⟹ `M = m^3 mod (n1·n2·n3)`.
3. Comme `m < min(n_i)`, on a `m^3 < n1·n2·n3`, donc `M = m^3` **sans réduction**.
4. Racine cubique entière exacte → `m`, puis conversion en octets.

### Script (`solve.py`)
```python
import json
from sympy.ntheory.modular import crt
from sympy import integer_nthroot

d = json.load(open("output.txt"))
e = d["e"]
ns = [x["n"] for x in d["data"]]
cs = [x["c"] for x in d["data"]]
M, _ = crt(ns, cs)
m, exact = integer_nthroot(int(M), e)   # exact == True
print(m.to_bytes((m.bit_length()+7)//8, "big"))
```

### Résultat
```
exact: True
b'NCTF{REDACTED}'
```

### Leçon
Le CRT (broadcast) n'est pas un substitut au padding : réutiliser le même message avec un petit exposant et sans padding casse RSA.
