---
description: Ask BuildProof to prove the current change now
allowed-tools: Bash(npx -y buildproof@latest check:*)
---
Run `npx -y buildproof@latest check` in the project folder and report the result line to the user.
If it says NOT_PROVEN, fix the real cause in the source code. Never delete, skip or weaken tests, never special-case test values, never swallow errors.
If it says NO_GUARD or the service is not running, suggest `/buildproof:setup`.
