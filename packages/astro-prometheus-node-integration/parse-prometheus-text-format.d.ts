declare module "parse-prometheus-text-format" {
	interface ParsedSample {
		labels?: Record<string, string>;
		value?: string;
		buckets?: Record<string, string>;
		quantiles?: Record<string, string>;
		count?: string;
		sum?: string;
	}

	interface ParsedMetricFamily {
		name: string;
		help: string;
		type: string;
		metrics: ParsedSample[];
	}

	export default function parsePrometheusTextFormat(
		metrics: string,
	): ParsedMetricFamily[];
}
