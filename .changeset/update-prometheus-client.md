---
"astro-prometheus-node-integration": major
---

Replace the deprecated `prom-client` peer dependency with `@prometheus-io/client@^0.16.1`, its official successor from the Prometheus project. `prom-client` now prints a deprecation warning on install.

**Breaking changes**

- The peer dependency is now `@prometheus-io/client@^0.16.1` instead of `prom-client@^15`.
- Node.js `^22 || ^24 || >=26` is required, matching `@prometheus-io/client`.
- The re-exported `Prometheus` namespace is now `@prometheus-io/client`. Its `Counter`, `Gauge`, `Histogram` and `Summary` types default their label names to `never` instead of `string`, so a metric annotated without label names fails to type-check when called with labels. Runtime behaviour is unchanged.
- In Node.js `cluster` mode, the primary and its workers must be upgraded together, because the new client uses different IPC message names.

**How to upgrade**

1. Install the new peer and remove the old one once nothing else in your app needs it:

   ```sh
   pnpm add astro-prometheus-node-integration@^3 @prometheus-io/client@^0.16.1
   pnpm remove prom-client
   ```

2. Change imports from `prom-client` to `@prometheus-io/client`, and any `vite.ssr.external: ["prom-client"]` entry to `["@prometheus-io/client"]`.
3. Add label names to annotated metric types: `Prometheus.Counter` becomes `Prometheus.Counter<"route">`. Metrics whose type is inferred from `labelNames` need no change.
4. Make sure only one copy of `@prometheus-io/client` is installed, so your app and the integration share one registry.

See [MIGRATION.md](https://github.com/dvelasquez/astro-prometheus-integration/blob/main/packages/astro-prometheus-node-integration/MIGRATION.md#migration-guide-v2--v3) for details.
