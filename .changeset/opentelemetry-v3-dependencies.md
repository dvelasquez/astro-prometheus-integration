---
"astro-opentelemetry-integration": minor
---

Update the bundled OpenTelemetry dependencies. `@opentelemetry/resources` and `@opentelemetry/sdk-metrics` move to 3.2.0, `@opentelemetry/sdk-node` and the exporters move to 0.303.0, `@opentelemetry/auto-instrumentations-node` moves to 0.85.0, and `@opentelemetry/api` moves to 1.10.0. If your app imports OpenTelemetry packages directly and passes their objects to this integration, align those packages with these versions.
