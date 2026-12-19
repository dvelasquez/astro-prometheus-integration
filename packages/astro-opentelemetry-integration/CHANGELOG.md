# astro-opentelemetry-integration

## 0.3.0

### Minor Changes

- [#473](https://github.com/dvelasquez/astro-prometheus-integration/pull/473) [`1743df2`](https://github.com/dvelasquez/astro-prometheus-integration/commit/1743df2da7dc6e18ad80bfa8610a820612e435bd) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Update the bundled OpenTelemetry dependencies. `@opentelemetry/resources` and `@opentelemetry/sdk-metrics` move to 3.2.0, `@opentelemetry/sdk-node` and the exporters move to 0.303.0, `@opentelemetry/auto-instrumentations-node` moves to 0.85.0, and `@opentelemetry/api` moves to 1.10.0. If your app imports OpenTelemetry packages directly and passes their objects to this integration, align those packages with these versions.

### Patch Changes

- [#473](https://github.com/dvelasquez/astro-prometheus-integration/pull/473) [`1743df2`](https://github.com/dvelasquez/astro-prometheus-integration/commit/1743df2da7dc6e18ad80bfa8610a820612e435bd) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Build with tsdown and TypeScript 7.1 instead of tsup. The public API and the `dist/` entry paths are unchanged. Internal modules are no longer inlined into every entry file: entries now import shared modules, and some type declarations live in hashed `.d.ts` chunks.

## 0.2.2

### Patch Changes

- [#359](https://github.com/dvelasquez/astro-prometheus-integration/pull/359) [`9860732`](https://github.com/dvelasquez/astro-prometheus-integration/commit/98607320bc1deca13c4da2d973afdade7fe88356) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Remove deprecated `astro-integration-kit` dependency; integrations are now plain Astro factories with Zod-validated options.

## 0.2.1

### Patch Changes

- [#357](https://github.com/dvelasquez/astro-prometheus-integration/pull/357) [`9dd12a6`](https://github.com/dvelasquez/astro-prometheus-integration/commit/9dd12a6ad5f301be479b839d753e9e8510d401d1) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Fix standalone Node startup by baking OTel options into the server entry before loading the SDK. Previously options only lived on `globalThis` during Astro config, so `node dist/server/entry.mjs` crashed with `Cannot read properties of undefined (reading 'serviceName')` ([#354](https://github.com/dvelasquez/astro-prometheus-integration/issues/354)).

## 0.2.0

### Minor Changes

- [`06e64c7`](https://github.com/dvelasquez/astro-prometheus-integration/commit/06e64c74a27d337235e2a7d769115a4e25fdc5fa) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Add support for Astro 6 and `@astrojs/node` v10

  Both packages now declare `astro: "^5.0.0 || ^6.0.0"` and `@astrojs/node: "^9.0.0 || ^10.0.0"` as peer dependencies.

  **`astro-prometheus-node-integration`** additionally includes:
  - Fix Zod v4 compatibility: Astro 6 bundles Zod v4, which removed the `.args().returns()` chain on `z.function()`. All function schemas now use the new `z.function({ input, output })` API.
  - Fix Zod v4 `.default({})` behaviour: explicit default objects are now passed to satisfy the output type, avoiding runtime errors when optional nested fields are absent.
  - Export `ObservedEntry` and `OutboundMetricContext` types from the main package entry point, so consumers can annotate outbound-metrics callbacks without importing from internal paths.

## 0.1.1

### Patch Changes

- [`99d8c76`](https://github.com/dvelasquez/astro-prometheus-integration/commit/99d8c76ff3341d890bb891b232ef1b0860d72a6d) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Updated link to author site: https://d13z.dev

## 0.1.0

### Minor Changes

- [#85](https://github.com/dvelasquez/astro-prometheus-integration/pull/85) [`3f9ed72`](https://github.com/dvelasquez/astro-prometheus-integration/commit/3f9ed7212500cc7411ff37d8f3bff9d00d7420aa) Thanks [@dvelasquez](https://github.com/dvelasquez)! - Add comprehensive OpenTelemetry integration for Astro applications

  ## Features
  - **Automatic HTTP instrumentation**: Tracks request count, duration, and server response metrics
  - **Multiple exporter support**: Prometheus, OTLP (HTTP/gRPC/Proto), and console exporters
  - **Distributed tracing**: Full request tracing with automatic span creation
  - **Zero-config defaults**: Works out of the box with sensible defaults
  - **Flexible configuration**: Environment variables and programmatic configuration
  - **Auto-instrumentation**: Automatic Node.js instrumentation for comprehensive observability

  ## Installation

  ```bash
  pnpm astro add astro-opentelemetry-integration @astrojs/node
  ```

  ## Quick Start

  ```js
  import { defineConfig } from "astro/config";
  import node from "@astrojs/node";
  import otelIntegration from "astro-opentelemetry-integration";

  export default defineConfig({
    integrations: [otelIntegration()],
    adapter: node({ mode: "standalone" }),
  });
  ```

  ## Requirements
  - Node.js >= 22.0.0
  - Astro ^5.0.0
  - @astrojs/node adapter (serverless adapters not supported)

  This integration provides production-ready observability for Astro applications with minimal setup.
