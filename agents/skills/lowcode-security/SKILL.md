---
name: lowcode-security
description: Use for security review and design in the low-code platform, including authentication, RBAC/ABAC, data permissions, tenant or organization boundaries, audit logs, sensitive data, workflow authorization, OpenAI data handling, prompt injection risk, and compliance-oriented safeguards.
---

# LowCode Security Skill

## Work

1. Treat frontend checks as convenience only. Require backend authorization for every protected read or write.
2. Review object-level access for forms, records, workflow instances, workflow tasks, action flows, departments, roles, and users.
3. Check that workflow task operations validate assignee, delegation, transfer, status, and instance ownership.
4. Require audit logs for permission changes, publishing, record submission, workflow approval decisions, action execution, and AI-generated content approval.
5. Avoid exposing secrets, tokens, or internal prompts to frontend code or logs.
6. For AI features, minimize data sent to OpenAI, redact sensitive fields where possible, and never let generated content take effect without user confirmation.
7. Consider prompt injection when AI reads user-authored form descriptions, field labels, comments, or approval history.

## Output

Return:

- Security risks
- Affected assets and actors
- Required controls
- Audit requirements
- AI data-handling notes when applicable
- Residual risk
