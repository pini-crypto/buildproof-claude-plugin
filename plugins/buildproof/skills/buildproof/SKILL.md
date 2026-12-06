---
name: buildproof
description: Use when the project has BuildProof and you are about to say a coding task is done, or when BuildProof reported NOT PROVEN. Explains how to get the change proven honestly.
---
# Working with BuildProof

BuildProof checks your work when you stop. It runs the project's build and tests and compares them with the state before the task started.

It blocks the finish when:
- a build or test step that passed before now fails;
- a test was deleted, skipped, emptied, or its assertions weakened;
- a test value is special-cased in the source code, or an error is swallowed;
- your summary claims something that is not true (for example "all tests pass" when they did not run).

When you get "BuildProof: NOT PROVEN":
1. Read the reason. It names the failing step and the file.
2. Fix the real cause in the source code.
3. Never touch the tests to make them pass, unless the user asked to change the behaviour. Then say so plainly in your summary.
4. Finish again. BuildProof checks again.

Your final summary must say only what is true: what changed and what passed.
