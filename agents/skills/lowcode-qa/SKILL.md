---
name: lowcode-qa
description: Use for test strategy, test cases, automated tests, regression coverage, acceptance checks, and QA plans for low-code platform workflows including form publishing, data submission, action flows, workflow approval, permissions, audit logs, and AI draft review.
---

# LowCode QA Skill

## Work

1. Map the user request to affected workflows: auth, form design, form runtime, record submission, action flow, workflow approval, admin, permissions, audit, or AI generation.
2. Cover happy paths, permission failures, validation failures, duplicate submissions, stale versions, and rollback or retry behavior.
3. For backend changes, prefer unit tests around services and validators plus integration tests around database state transitions.
4. For frontend changes, prefer component or interaction tests for validation, visibility, read-only mode, and permission-driven UI.
5. For end-to-end flows, test the minimum business loop: create or publish form, fill record, submit, trigger action, start workflow, approve, and inspect logs.
6. Include regression checks for published version immutability and historical data readability.
7. Keep tests deterministic. Avoid relying on external OpenAI calls in normal CI; mock AI responses and validate draft-review behavior.
8. When manual or browser verification requires logging in, read the account list from the repository root `account.md` and use an appropriate listed account.

## Output

Return:

- Test scope
- Critical scenarios
- Suggested automated tests
- Manual verification steps when automation is not practical
- Remaining coverage gaps
