---
tags: [engineering, security, lgpd]
created: 2026-11-25
status: active
---

# Security Baseline

- AuthN forte; AuthZ por tenant e papel
- Encryption in transit (TLS) e at rest (quando houver datastore)
- Audit log de acessos a dados operacionais do cliente
- Sandbox sem exfiltração para fornecedor sem consentimento
- Dependency scanning + secret scanning no CI (quando existir)
- Ver [[Data & LGPD Boundaries]]
