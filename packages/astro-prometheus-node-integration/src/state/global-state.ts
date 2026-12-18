// Process-wide state that must survive module re-evaluation.
//
// In `astro dev`, Vite inlines the middleware modules and re-evaluates them on
// HMR, so module-level caches come back empty. @prometheus-io/client is externalized and
// keeps its registries, so an empty cache would re-register existing metrics
// and throw. Keeping the caches on globalThis ties them to the process instead.
import type { PerformanceObserver } from "node:perf_hooks";
import type client from "@prometheus-io/client";

export type InboundLabel = "method" | "path" | "status";
export type OutboundLabel = "method" | "host" | "status" | "endpoint" | "app";

export interface InboundMetrics {
	httpRequestsTotal: client.Counter<InboundLabel>;
	httpRequestDuration: client.Histogram<InboundLabel>;
	httpServerDurationSeconds: client.Histogram<InboundLabel>;
}

export interface OutboundMetrics {
	httpResponsesTotal: client.Counter<OutboundLabel>;
	httpResponseDuration: client.Histogram<OutboundLabel>;
	httpResponseErrorTotal: client.Counter<OutboundLabel | "error_reason">;
}

interface GlobalState {
	middlewareMetrics: Map<client.Registry, InboundMetrics>;
	inboundMetrics: Map<client.Registry, InboundMetrics>;
	outboundMetrics: Map<client.Registry, OutboundMetrics>;
	outboundObserver?: PerformanceObserver | undefined;
	processedEntries: Map<string, number>;
}

const GLOBAL_STATE_KEY: unique symbol = Symbol.for(
	"astro-prometheus-node-integration.state",
);

export const getGlobalState = (): GlobalState => {
	const store = globalThis as typeof globalThis & {
		[GLOBAL_STATE_KEY]?: GlobalState;
	};
	// Default each field on its own: another copy or version of the package may
	// have created the object with fewer fields.
	store[GLOBAL_STATE_KEY] ??= {} as GlobalState;
	const state = store[GLOBAL_STATE_KEY];
	state.middlewareMetrics ??= new Map();
	state.inboundMetrics ??= new Map();
	state.outboundMetrics ??= new Map();
	state.processedEntries ??= new Map();
	return state;
};
