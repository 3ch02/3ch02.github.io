---
title: "webview-bridge — pont JS↔Java d'une WebView Android"
category: "Mobile"
ctf: "NCTF 2026"
competition: nctf-2026
date: 2026-11-20
summary: "Un pont JavaScript exposé à une WebView déchiffre un secret premium par XOR dérivé d'un token fixe ; on reproduit le déchiffrement hors appareil."
tags:
  - mobile
  - android
  - webview
  - reverse-engineering
lang: fr
---

*NCTF 2026 — write-up de l'équipe **z3n_** (championne nationale du Togo, CERT.tg). Membre : **KERIM Loukouman (3ch0)**.*

## webview-bridge

### Résumé
APK miniature (assets WebView + bridge Java décompilé). Un seul appel `AndroidBridge.getSecret(token)` révèle le secret premium (= flag).

### Analyse
- `WebActivity` charge `file:///android_asset/index.html` et injecte `JsBridge` sous le nom `AndroidBridge`.
- `assets/app.js` appelle `getSecret` avec le token fixe `brg_2f9a_unlock_token`.
- `JsBridge.java` stocke un ciphertext Base64 `ENC` et le déchiffre par XOR avec `SHA-256(token || byte(i/32))[i%32]` pour chaque octet.

### Exploitation
Reproduire localement le déchiffrement (pas besoin de device/réseau) avec le token du JS et `ENC` du Java → flag.

### Flag
`NCTF{REDACTED}`

### Leçon
Un pont `@JavascriptInterface` exposé à une WebView qui charge du contenu local reste un secret embarqué dans l'app : clé et ciphertext livrés avec l'APK, donc extractibles statiquement. Le secret ne doit pas vivre côté client.
