// Lists files a build agent must not touch, from `git diff --name-status` on stdin. Enforced by the
// workflow, so it holds whatever the model or harness does with its deny rules (DECISIONS.md D7).
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ALWAYS = [/^docs\//, /^\.github\//, /(^|\/)\.env/];
const MIGRATION = /^supabase\/migrations\//;

export function protectedChanges(nameStatus) {
  const hits = [];
  for (const line of nameStatus.split("\n")) {
    if (!line.trim()) continue;
    const [status, path] = line.split("\t");
    if (ALWAYS.some((re) => re.test(path)) || (MIGRATION.test(path) && !status.startsWith("A"))) hits.push(path);
  }
  return hits;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const hits = protectedChanges(readFileSync(0, "utf8"));
  if (hits.length) process.stdout.write(hits.join("\n") + "\n");
}
