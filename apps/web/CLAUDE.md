# apps/web

Next.js App Router. No styling framework yet; plain CSS modules if needed.

- This Next.js version may differ from your training data: check `node_modules/next/dist/docs/` before using an API you are unsure of. `proxy.ts` replaces middleware.
- Pages and route handlers stay thin; logic lives in `src/lib/**` modules that take their dependencies (Supabase client, clock) as parameters, so unit tests pass fakes.
- Components are tested by rendering with `react-dom/server` (`renderToStaticMarkup`) and asserting on text; do not assert on markup React generates itself.
- Route handlers fail closed: missing env or store errors give `500 { error: "server_error" }` with no detail.
- Times shown to parents use the family's timezone; never assume UTC for display.
