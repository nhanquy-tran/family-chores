// Prices an agent run from its token counts. Claude Code prices tokens as Claude models, so its
// total_cost_usd is wrong when ANTHROPIC_BASE_URL points at another provider (DECISIONS.md D6).
// USD per million tokens, DeepSeek peak prices (an upper bound; off-peak is half). Cache writes count as input.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const PRICES = {
  "deepseek-v4-pro": { input: 1.32, cache_read: 0.044, output: 3.96 },
  "deepseek-flash": { input: 0.3, cache_read: 0.006, output: 1.2 },
};

export function priceFor(model) {
  const base = String(model ?? "").replace(/\[.*\]$/, "");
  return PRICES[base] ?? null;
}

const M = 1_000_000;

export function costFromResult(result, configuredModel) {
  const perModel = result.modelUsage
    ? Object.entries(result.modelUsage).map(([model, u]) => ({
        model,
        input: (u.inputTokens ?? 0) + (u.cacheCreationInputTokens ?? 0),
        cache_read: u.cacheReadInputTokens ?? 0,
        output: u.outputTokens ?? 0,
        harnessUsd: u.costUSD,
      }))
    : result.usage
      ? [{
          model: configuredModel,
          input: (result.usage.input_tokens ?? 0) + (result.usage.cache_creation_input_tokens ?? 0),
          cache_read: result.usage.cache_read_input_tokens ?? 0,
          output: result.usage.output_tokens ?? 0,
        }]
      : [];

  const tokens = { input: 0, output: 0, cache_read: 0 };
  let usd = 0;
  let priced = false;
  for (const m of perModel) {
    tokens.input += m.input;
    tokens.output += m.output;
    tokens.cache_read += m.cache_read;
    const p = priceFor(m.model);
    if (p) {
      priced = true;
      usd += (m.input * p.input + m.cache_read * p.cache_read + m.output * p.output) / M;
    } else {
      usd += m.harnessUsd ?? 0;
    }
  }
  if (!priced) return { usd: result.total_cost_usd ?? usd, source: "harness", tokens };
  return { usd, source: "tokens", tokens };
}

// CLI: node token-cost.mjs <result-json-file> <model>  ->  prints {"usd":..,"source":..,"tokens":{..}}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const result = JSON.parse(readFileSync(process.argv[2], "utf8"));
  process.stdout.write(JSON.stringify(costFromResult(result, process.argv[3])));
}
