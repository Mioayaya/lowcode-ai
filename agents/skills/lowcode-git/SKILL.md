---
name: lowcode-git
description: Use for Git workflow support in the low-code platform project, including checking diffs, preparing commits, writing commit messages, summarizing changes, drafting PR descriptions, preserving user changes, and keeping commit scope clean.
---

# LowCode Git Skill

## Work

1. Inspect `git status` and relevant diffs before preparing any commit or PR text.
2. Never revert user changes unless explicitly requested.
3. Keep commits scoped by feature or fix. Do not combine unrelated formatting, scaffolding, and behavior changes when they can be separated.
4. Mention migrations, API contract changes, config changes, and generated files explicitly in summaries.
5. Use Chinese or English commit messages consistently with the surrounding project history.
6. Before commit, confirm tests or explain why they were not run.

## Output

For commit preparation, return:

- Files included
- Files intentionally excluded
- Suggested commit message
- Verification run

For PR descriptions, return:

- Summary
- Behavior changes
- Tests
- Risk and rollout notes
