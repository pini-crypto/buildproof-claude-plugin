# BuildProof for Claude Code

Claude cannot finish a coding task until the change is proven: your build and tests pass, no test was deleted, skipped or weakened, and the summary tells the truth.

## Install

```
/plugin marketplace add pini-crypto/buildproof-claude-plugin
/plugin install buildproof@buildproof
/buildproof:setup
```

`/buildproof:setup` runs `npx buildproof init` in your project and starts a free 14-day trial (no card).

## What it does

- When you send a prompt, BuildProof records the baseline (build and tests before the change).
- When Claude stops, BuildProof runs them again and checks test integrity.
- Not proven: Claude gets the reason and is sent back to fix the real cause.
- Proven: Claude finishes normally.

If BuildProof is not set up on the project, the plugin does nothing and never blocks Claude.

Commands: `/buildproof:setup`, `/buildproof:check`, `/buildproof:rollback`.

Requires Node.js 18 or later. Everything runs on your computer. More: https://buildproof.mgrprosnetwork.com
