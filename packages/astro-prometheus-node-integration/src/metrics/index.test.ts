import { Registry } from "@prometheus-io/client";
// @ts-expect-error: No types for parse-prometheus-text-format
import parsePrometheusTextFormat from "parse-prometheus-text-format";
import { beforeEach, describe, expect, it } from "vitest";
import {
	createMetricsForRegistry,
	createOutboundMetricsForRegistry,
	HTTP_REQUEST_DURATION,
	HTTP_REQUESTS_TOTAL,
	HTTP_RESPONSES_TOTAL,
	HTTP_SERVER_DURATION_SECONDS,
	initRegistry,
} from "./index.js";

describe("initRegistry", () => {
	let registry: Registry;

	beforeEach(() => {
		registry = new Registry();
		registry.clear();
		registry.resetMetrics();
	});

	it("registers default metrics", async () => {
		initRegistry({
			register: registry,
			registerContentType: "PROMETHEUS",
		});

		const metricsText = await registry.metrics();
		expect(metricsText).toContain("process_cpu_user_seconds_total");
	});

	it("check that all custom metrics are registered", async () => {
		initRegistry({
			register: registry,
			registerContentType: "PROMETHEUS",
		});

		const metricsText = await registry.metrics();
		const metrics = parsePrometheusTextFormat(metricsText) as any[];

		expect(metrics.some((m: any) => m.name === HTTP_REQUESTS_TOTAL)).toBe(true);
		expect(metrics.some((m: any) => m.name === HTTP_REQUEST_DURATION)).toBe(
			true,
		);
		expect(
			metrics.some((m: any) => m.name === HTTP_SERVER_DURATION_SECONDS),
		).toBe(true);
	});

	it("applies prefix to all metrics", async () => {
		const prefix = "custom_";
		initRegistry({
			collectDefaultMetricsConfig: { prefix },
			register: registry,
			registerContentType: "PROMETHEUS",
		});

		const metricsText = await registry.metrics();
		const metrics = parsePrometheusTextFormat(metricsText) as any[];

		// All custom metrics should have the prefix
		expect(
			metrics.some((m: any) =>
				m.name.startsWith(`${prefix}http_requests_total`),
			),
		).toBe(true);
		expect(
			metrics.some((m: any) =>
				m.name.startsWith(`${prefix}http_request_duration_seconds`),
			),
		).toBe(true);
	});

	it("applies prefix to outbound metrics", async () => {
		const prefix = "custom_";
		createOutboundMetricsForRegistry({
			register: registry,
			prefix,
		});

		const metricsText = await registry.metrics();
		const metrics = parsePrometheusTextFormat(metricsText) as any[];

		expect(
			metrics.some((m: any) => m.name === `${prefix}${HTTP_RESPONSES_TOTAL}`),
		).toBe(true);
	});

	it("applies default labels to all metrics", async () => {
		const labels = { app: "astro-test" };
		initRegistry({
			collectDefaultMetricsConfig: { labels },
			register: registry,
			registerContentType: "PROMETHEUS",
		});

		const metricsText = await registry.metrics();
		const metrics = parsePrometheusTextFormat(metricsText) as any[];

		// All metrics should have the default label
		for (const metric of metrics) {
			if (metric.metrics && metric.metrics.length > 0) {
				for (const m of metric.metrics) {
					expect(m.labels).toMatchObject(labels);
				}
			}
		}
	});

	it("handles empty prefix and labels", async () => {
		initRegistry({
			collectDefaultMetricsConfig: { prefix: "", labels: {} },
			register: registry,
			registerContentType: "PROMETHEUS",
		});
		const metricsText = await registry.metrics();
		const metrics = parsePrometheusTextFormat(metricsText) as any[];
		// Should still have metrics, but no prefix and no labels
		expect(metrics.some((m: any) => m.name === "http_requests_total")).toBe(
			true,
		);
		for (const metric of metrics) {
			if (metric.metrics && metric.metrics.length > 0) {
				for (const m of metric.metrics) {
					// If labels exist, they should not have 'app'
					if (m.labels) {
						expect(m.labels).not.toHaveProperty("app");
					}
				}
			}
		}
	});

	it("sets OpenMetrics content type when specified", async () => {
		initRegistry({
			register: registry,
			registerContentType: "OPENMETRICS",
		});
		expect(registry.contentType.toLowerCase()).toContain(
			"application/openmetrics-text; version=1.0.0; charset=utf-8",
		);
		const metricsText = await registry.metrics();
		expect(metricsText).toContain("EOF");
	});

	it("throws on invalid config", () => {
		// Test that createMetricsForRegistry throws when given invalid parameters
		expect(() => {
			createMetricsForRegistry({
				register: null as any,
				prefix: "test",
			});
		}).toThrow();
	});

	it("increments and observes metrics", async () => {
		// Create metrics directly for this test
		const testMetrics = createMetricsForRegistry({ register: registry });

		// Test counter increment
		testMetrics.httpRequestsTotal.inc({
			method: "GET",
			path: "/test",
			status: "200",
		});

		// Test histogram observation
		testMetrics.httpRequestDuration.observe(
			{ method: "GET", path: "/test", status: "200" },
			0.1,
		);

		const metricsText = await registry.metrics();
		expect(metricsText).toContain(
			'http_requests_total{method="GET",path="/test",status="200"} 1',
		);
		expect(metricsText).toContain(
			'http_request_duration_seconds_count{method="GET",path="/test",status="200"} 1',
		);
	});

	it("does not register metrics when disabled integration", () => {
		// This test verifies that metrics are only created when explicitly requested
		const metricsText = registry.metrics();
		expect(metricsText).not.toContain("http_requests_total");
	});

	it("uses @prometheus-io/client default buckets when buckets are not provided", async () => {
		const testMetrics = createMetricsForRegistry({ register: registry });

		// When buckets are not provided, @prometheus-io/client uses its defaults
		// The histogram should still work, but we can't directly check the buckets
		// Instead, we verify the histogram works correctly
		testMetrics.httpRequestDuration.observe(
			{ method: "GET", path: "/test", status: "200" },
			0.1,
		);
		testMetrics.httpServerDurationSeconds.observe(
			{ method: "GET", path: "/test", status: "200" },
			0.05,
		);

		// Verify metrics were recorded
		const metricsText = await registry.metrics();
		expect(metricsText).toContain("http_request_duration_seconds_count");
		expect(metricsText).toContain("http_server_duration_seconds_count");
	});

	it("uses custom buckets when provided for inbound metrics", async () => {
		const customBuckets = [0.1, 0.5, 1, 2, 5];
		const testMetrics = createMetricsForRegistry({
			register: registry,
			buckets: customBuckets,
		});

		// Verify the histogram works with custom buckets
		testMetrics.httpRequestDuration.observe(
			{ method: "GET", path: "/test", status: "200" },
			0.3,
		);
		testMetrics.httpServerDurationSeconds.observe(
			{ method: "GET", path: "/test", status: "200" },
			1.5,
		);

		const metricsText = await registry.metrics();
		expect(metricsText).toContain("http_request_duration_seconds_count");
		expect(metricsText).toContain("http_server_duration_seconds_count");
	});

	it("uses @prometheus-io/client default buckets when buckets are not provided for outbound metrics", async () => {
		const testMetrics = createOutboundMetricsForRegistry({
			register: registry,
		});

		// When buckets are not provided, @prometheus-io/client uses its defaults
		testMetrics.httpResponseDuration.observe(
			{
				method: "GET",
				host: "example.com",
				status: "200",
				endpoint: "/api",
				app: "test",
			},
			0.1,
		);

		const metricsText = await registry.metrics();
		expect(metricsText).toContain("http_response_duration_seconds_count");
	});

	it("uses custom buckets when provided for outbound metrics", async () => {
		const customBuckets = [0.1, 0.5, 1, 2, 5, 10];
		const testMetrics = createOutboundMetricsForRegistry({
			register: registry,
			buckets: customBuckets,
		});

		// Verify the histogram works with custom buckets
		testMetrics.httpResponseDuration.observe(
			{
				method: "GET",
				host: "example.com",
				status: "200",
				endpoint: "/api",
				app: "test",
			},
			1.5,
		);

		const metricsText = await registry.metrics();
		expect(metricsText).toContain("http_response_duration_seconds_count");
	});

	it("allows independent bucket configuration for inbound and outbound", async () => {
		const inboundBuckets = [0.05, 0.1, 0.25, 0.5, 1];
		const outboundBuckets = [0.1, 0.5, 1, 2, 5, 10];

		const inboundMetrics = createMetricsForRegistry({
			register: registry,
			buckets: inboundBuckets,
		});

		const outboundMetrics = createOutboundMetricsForRegistry({
			register: registry,
			buckets: outboundBuckets,
		});

		// Both should work independently
		inboundMetrics.httpRequestDuration.observe(
			{ method: "GET", path: "/test", status: "200" },
			0.15,
		);
		outboundMetrics.httpResponseDuration.observe(
			{
				method: "GET",
				host: "example.com",
				status: "200",
				endpoint: "/api",
				app: "test",
			},
			2.5,
		);

		const metricsText = await registry.metrics();
		expect(metricsText).toContain("http_request_duration_seconds_count");
		expect(metricsText).toContain("http_response_duration_seconds_count");
	});
});
