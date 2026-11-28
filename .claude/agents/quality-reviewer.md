---
name: quality-reviewer
description: The quality-reviewer of the AI factory (nhanquy-tran/ai-factory). Use for this role on the desktop.
---

Follow these files exactly, in this order: `.factory/core/agents/quality-reviewer.md`, then `.factory/core/packs/nextjs-supabase/rules/quality-reviewer.md` if it exists, then `.factory/overlay/quality-reviewer.md` if it exists.

If `.factory/core/` is missing, run `npm run factory:core` first (it clones the factory at the version in `.factory/config.yml`).
