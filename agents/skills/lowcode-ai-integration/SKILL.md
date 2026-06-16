---
name: lowcode-ai-integration
description: Use for OpenAI integration in the low-code platform, including form draft generation, action or workflow suggestions, field explanation, approval summaries, structured outputs, prompt design, safety review, cost controls, human confirmation flows, and AI feature tests.
---

# LowCode AI Integration Skill

## Work

1. Treat AI as an enhancement module, not a first-stage dependency for core form, action, workflow, or permission flows.
2. Require generated content to enter draft state. Users must review and confirm before publishing forms, applying workflows, changing actions, or saving summaries as official records.
3. Use structured outputs for generated form schemas, action suggestions, workflow drafts, and summaries. Validate outputs against server-side schemas before storing them.
4. Minimize prompt inputs. Send only the business context needed for the task and avoid secrets or unnecessary sensitive fields.
5. Protect against prompt injection from user-authored descriptions, comments, field labels, and approval history.
6. Record AI generation metadata: user, feature, input reference, model, status, generated draft id, confirmation status, and error details.
7. Mock AI responses in automated tests. Do not require live OpenAI calls in normal CI.

## Output

Return:

- AI feature boundary
- Prompt/input design
- Structured output schema
- Draft and confirmation flow
- Safety and privacy notes
- Test strategy
