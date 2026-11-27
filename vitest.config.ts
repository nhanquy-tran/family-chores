import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/*/src/**/*.test.ts", "apps/*/src/**/*.test.ts", "apps/*/src/**/*.test.tsx", "supabase/tests/**/*.test.ts", ".github/scripts/**/*.test.mjs"],
    // Database tests load a migrated PGlite snapshot built once here (see supabase/tests/harness.ts).
    globalSetup: ["supabase/tests/global-setup.ts"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    coverage: {
      provider: "v8",
      include: ["packages/shared/src/**/*.{ts,tsx}", "apps/web/src/**/*.{ts,tsx}"],
      exclude: ["**/*.test.*", "**/*.d.ts", "apps/web/src/app/layout.tsx"],
      reporter: ["text-summary", "json-summary"],
      thresholds: {
        // Fixed minimums for the experiment (no auto-raise): see docs/experiment/DECISIONS.md D9.
        lines: 75,
        branches: 75,
        "packages/shared/src/**": { lines: 90, branches: 80 },
        "apps/web/src/lib/**": { lines: 90, branches: 80 },
      },
    },
  },
});
