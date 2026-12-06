---
description: Undo every change made since the task started (BuildProof full rollback)
allowed-tools: Bash(npx -y buildproof@latest rollback:*)
---
First ask the user to confirm that they want to undo all changes made since the task started. Only after a clear yes, run `npx -y buildproof@latest rollback` and report the result line.
