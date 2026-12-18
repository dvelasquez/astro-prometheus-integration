# Migration guide: v2 → v3

Version 3 requires `@prometheus-io/client@^0.16.1` as a peer dependency. The client supports Node.js 22, 24, and 26 or later.

Install the new peer dependency in your Astro app:

```sh
pnpm add @prometheus-io/client@^0.16.1
```

Change your application imports and any `vite.ssr.external` entry from `prom-client` to `@prometheus-io/client`. Remove `prom-client` from your app dependencies once your app and its libraries have migrated. Use a single installed copy of `@prometheus-io/client` so your app and the integration share a registry. For Node.js clusters, upgrade the primary and its workers together because the new client uses different IPC message names.

## TypeScript: label names default to `never`

In `prom-client`, `Counter`, `Gauge`, `Histogram` and `Summary` defaulted their label-name type parameter to `string`. In `@prometheus-io/client` it defaults to `never`, so a metric typed without it rejects every labelled call. This also applies to the `Prometheus` namespace re-exported by this integration. Runtime behaviour is unchanged; only type-checking fails.

```ts
// Before: compiles with prom-client, fails with @prometheus-io/client
const hits: Prometheus.Counter = new Prometheus.Counter({
	name: "hits",
	help: "Hits",
	labelNames: ["route"],
});
hits.inc({ route: "/" }); // error: not assignable to type 'never'

// After: name the labels
const hits: Prometheus.Counter<"route"> = new Prometheus.Counter({
	name: "hits",
	help: "Hits",
	labelNames: ["route"],
});
```

Metrics whose type is inferred from `labelNames`, without an explicit annotation, need no change.

# Migration guide: v1 → v2

Version 2 makes `prom-client` a **peer dependency** instead of bundling it as a direct dependency of `astro-prometheus-node-integration`.

## Why this changed

`prom-client` keeps process-wide state (default registry, Node.js `cluster` aggregation via `AggregatorRegistry`). When the integration, your app, and other libraries each resolve a different physical copy of `prom-client` (common with pnpm), cluster metrics aggregation silently fails.

Declaring `prom-client` as a peer dependency means your application owns a single shared instance.

## What you need to do

### 1. Upgrade the integration

```bash
pnpm add astro-prometheus-node-integration@^2
# or
npm install astro-prometheus-node-integration@^2
# or
yarn add astro-prometheus-node-integration@^2
```

### 2. Install `prom-client` in your app

Add `prom-client` as a direct dependency of your Astro project (same major as the peer range, currently `^15`):

```bash
pnpm add prom-client@^15
# or
npm install prom-client@^15
# or
yarn add prom-client@^15
```

Or install both together:

```bash
pnpm add astro-prometheus-node-integration@^2 prom-client@^15
```

If you use `astro add` for a fresh install, it installs non-optional peer dependencies for you (including `prom-client`):

```bash
pnpm astro add astro-prometheus-node-integration @astrojs/node
```

### 3. No config API changes

Integration options and the public API are unchanged. You do not need to update `astro.config.*` for this migration.

## Optional: keep a single instance under SSR

If your Astro SSR bundle embeds `prom-client`, mark it external so Node resolves the app-owned copy:

```js
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import prometheusNodeIntegration from "astro-prometheus-node-integration";

export default defineConfig({
	integrations: [prometheusNodeIntegration()],
	adapter: node({ mode: "standalone" }),
	vite: {
		ssr: {
			external: ["prom-client"],
		},
	},
});
```

## Checklist

- [ ] Bump `astro-prometheus-node-integration` to v2
- [ ] Add `prom-client@^15` to your app `dependencies`
- [ ] Run install and confirm there is only one `prom-client` in the lockfile / `node_modules` resolution
- [ ] If you use Node.js `cluster` + `AggregatorRegistry`, verify aggregated `/metrics` after deploy
- [ ] (Optional) Set `vite.ssr.external: ["prom-client"]` for Astro SSR
