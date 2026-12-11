# Team Tasks

A small task tracker for teams: sign up, create a team, invite members, manage tasks and attachments.

This is a learning project. The goal is to take a simple app all the way to production — auth, security, deployment, CI/CD, caching, monitoring, backups and scaling.

## Status

Work in progress. Day 1 of 25 of my study plan.

## Tech stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (Drizzle ORM)
- **Cache / rate limiting:** Redis
- **Infrastructure:** Docker, Nginx, GitHub Actions, Terraform, Kubernetes
- **Observability:** Sentry, Prometheus, Grafana

## Project structure

```
team-tasks/
├── client/    # React frontend
├── server/    # Express API
└── NOTES.md   # Daily learning notes
```

## Getting started

> Setup instructions will be added once the client and server are in place.

Requirements:

- Node.js (LTS)
- Docker

## Workflow

- `main` is protected — all changes go through pull requests.
- One branch per feature, e.g. `feat/task-list`, `fix/login-error`.

## Roadmap

- [x] Repository setup, branch protection
- [ ] Frontend: pages, forms, routing
- [ ] REST API with validation
- [ ] PostgreSQL schema and migrations
- [ ] Auth and team permissions
- [ ] Security review and Row Level Security
- [ ] Docker and deployment with HTTPS
- [ ] CI/CD pipeline
- [ ] Rate limiting and caching
- [ ] Load balancing, logs, metrics and alerts
- [ ] Backups and recovery
- [ ] Infrastructure as Code (Terraform)
- [ ] Kubernetes
