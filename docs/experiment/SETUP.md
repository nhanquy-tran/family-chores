# Setup (owner)

Everything except secrets is already set up. Claude cannot see or set secrets.

## 1. Add the DeepSeek key (required)

Create an API key in the DeepSeek console (platform.deepseek.com › API keys), then either:

- GitHub: repo **Settings › Secrets and variables › Actions › New repository secret**, name `DEEPSEEK_API_KEY`; or
- terminal (prompts for the value, nothing lands in your shell history):

```powershell
gh secret set DEEPSEEK_API_KEY --repo nhanquy-tran/family-chores
```

## 2. Add a Claude key for the reviewer (recommended)

The AI review uses Claude Sonnet when this secret exists (DECISIONS.md D8), about $0.10 per review. You can reuse Family Guardian's Console key.

```powershell
gh secret set CLAUDE_API_KEY --repo nhanquy-tran/family-chores
```

Without it, the review runs on DeepSeek too.

## 3. Optional

- DeepSeek console: set a usage alert below your top-up.
- Repo variables (Settings › Secrets and variables › Actions › Variables):
  - `FACTORY_BUILD_MODEL=deepseek-flash` to try the cheaper model.
  - `FACTORY_BUILD_PROVIDER=anthropic` for a Claude control build (needs `CLAUDE_API_KEY`).

## Running a build

1. Claude (desktop) writes the spec as a PR from branch `spec/<issue>` with label `spec`; merging it labels the issue `ready`.
2. Label the issue `build-now`, or run:

```powershell
gh workflow run factory-build.yml --repo nhanquy-tran/family-chores -f issue=<n>
```

3. The build opens `factory/<n>` PR with an evidence table and dispatches CI and the review.
4. Gate: read the evidence and review, merge or fix (DECISIONS.md D14).

Check that the secrets are there (names only):

```powershell
gh secret list --repo nhanquy-tran/family-chores
```
