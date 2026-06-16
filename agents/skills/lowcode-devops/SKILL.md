---
name: lowcode-devops
description: Use for local environment, Docker Compose, database setup, environment variables, CI, build scripts, deployment, logging, monitoring, health checks, secrets handling, and operational readiness for the low-code platform.
---

# LowCode DevOps Skill

## Work

1. Keep local setup simple and reproducible before adding deployment complexity.
2. Prefer Docker Compose for MySQL in local development when the user wants isolated setup.
3. Keep secrets out of source control. Provide `.env.example` with names and safe sample values only.
4. Add health checks for backend service, database connectivity, and later worker or scheduler components.
5. Ensure migrations can be run repeatably and safely in local and CI environments.
6. Define separate frontend and backend build/test commands once projects exist.
7. Add structured logs and request IDs before complex workflow/action debugging depends on logs.
8. Avoid introducing Redis, queues, Kubernetes, or observability stacks before a concrete need exists.

## Output

Return:

- Environment changes
- Commands to run
- Config or secret expectations
- CI/deployment impact
- Operational risks
