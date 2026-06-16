---
name: lowcode-review
description: Use for code review of low-code platform changes, especially bugs, regressions, security issues, transaction mistakes, permission bypasses, missing audit logs, data versioning problems, workflow/action idempotency issues, and missing tests.
---

# LowCode Review Skill

## Work

1. Review as a defect-finding pass, not a summary pass.
2. Prioritize correctness, data integrity, security, permission enforcement, transaction boundaries, auditability, idempotency, and regression risk.
3. Verify that form records reference immutable published form versions.
4. Verify that workflow task transitions cannot be performed by unauthorized users or repeated into inconsistent states.
5. Verify that action flow execution logs inputs, outputs, status, errors, and timing.
6. Verify that frontend permission hiding is backed by server-side checks.
7. Check whether tests cover the changed behavior and the failure paths.

## Output

List findings first, ordered by severity. Each finding must include:

- Severity
- File and line
- Concrete failure mode
- Suggested fix

Then include:

- Open questions
- Test gaps
- Brief change summary only after findings

If no issues are found, say that clearly and mention residual risk.
