import { performance } from "node:perf_hooks";

const baseUrl = process.env.BASE_URL;
if (!baseUrl) {
  console.error("Set BASE_URL to the deployed/staging origin, e.g. https://staging.example.com");
  process.exit(2);
}
const parsedBase = new URL(baseUrl);
if (!["http:", "https:"].includes(parsedBase.protocol)) throw new Error("BASE_URL must use HTTP or HTTPS.");

const iterations = Math.max(5, Number.parseInt(process.env.ITERATIONS || "30", 10));
const concurrency = Math.max(1, Math.min(8, Number.parseInt(process.env.CONCURRENCY || "3", 10)));
const culture = process.env.CULTURE || "fa-IR";
const endpoints = [
  "/api/site/home",
  "/api/site/news-events",
  "/api/site/ui-resources"
];

function percentile(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)] || 0;
}

async function request(path) {
  const started = performance.now();
  const response = await fetch(new URL(path, parsedBase), {
    headers: { "Accept": "application/json", "Accept-Language": culture },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000)
  });
  const body = await response.arrayBuffer();
  const elapsedMs = performance.now() - started;
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return { elapsedMs, bytes: body.byteLength, status: response.status };
}

async function runPool(path, count) {
  const results = [];
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, count) }, async () => {
    while (cursor < count) {
      const index = cursor++;
      results[index] = await request(path);
    }
  });
  await Promise.all(workers);
  return results;
}

const report = {
  baseUrl: parsedBase.origin,
  culture,
  iterations,
  concurrency,
  generatedAt: new Date().toISOString(),
  endpoints: []
};

for (const path of endpoints) {
  await runPool(path, 3); // warm-up: exclude connection/JIT startup from the sample
  const samples = await runPool(path, iterations);
  const durations = samples.map(sample => sample.elapsedMs);
  const bytes = samples.map(sample => sample.bytes);
  report.endpoints.push({
    path,
    requests: samples.length,
    p50Ms: Number(percentile(durations, 0.50).toFixed(1)),
    p95Ms: Number(percentile(durations, 0.95).toFixed(1)),
    minMs: Number(Math.min(...durations).toFixed(1)),
    maxMs: Number(Math.max(...durations).toFixed(1)),
    averageResponseBytes: Math.round(bytes.reduce((sum, value) => sum + value, 0) / bytes.length),
    statusCodes: [...new Set(samples.map(sample => sample.status))]
  });
}

console.log(JSON.stringify(report, null, 2));
