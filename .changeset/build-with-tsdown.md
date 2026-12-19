---
"astro-prometheus-node-integration": patch
"astro-opentelemetry-integration": patch
---

Build with tsdown and TypeScript 7.1 instead of tsup. The public API and the `dist/` entry paths are unchanged. Internal modules are no longer inlined into every entry file: entries now import shared modules, and some type declarations live in hashed `.d.ts` chunks.
