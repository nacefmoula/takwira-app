# Takwira — Deployment & DevOps Notes

A football match-making platform (Angular 20 · Spring Boot 3.5 · MongoDB · Flask),
taken from source to a verified cloud deployment and a Kubernetes deployment.

## Architecture

```
                       ┌─────────────────────────────┐
  Browser ── HTTPS ──▶ │ frontend (nginx, PUBLIC)    │   only public entrypoint
                       │  · serves Angular SPA       │
                       │  · reverse-proxies /api,/ws │
                       └──────────────┬──────────────┘
                                      │  (internal network only)
                        ┌─────────────┴─────────────┐
                        ▼                            ▼
              ┌───────────────────┐        ┌──────────────────┐
              │ backend (Spring)  │        │ ai-service (Flask)│   INTERNAL
              │  JWT · WebSocket  │        └──────────────────┘
              └─────────┬─────────┘
                        ▼
              ┌───────────────────┐
              │ MongoDB           │   stateful, isolated
              │  Azure: Cosmos DB │   (managed in cloud)
              │  k8s: PVC-backed  │
              └───────────────────┘
```

Same container images run in **three** environments — only environment
variables differ (12-factor config):

| Environment | Orchestrator | DB | Entry |
|---|---|---|---|
| Local dev | docker-compose | Mongo container | `localhost:8080` |
| Cloud | Azure Container Apps | Cosmos DB (managed, serverless) | public Ingress FQDN |
| Kubernetes | kind (manifests → AKS-ready) | PVC-backed Mongo | nginx Ingress |

## Pipeline

GitHub Actions on every push/PR: backend Maven build+test → frontend
unit tests + prod build → on `main`, build & push all 3 images to GHCR
(tagged `latest` **and** the commit SHA for traceable deploys).
The registry is the handoff point: CI ends at "image pushed", every
orchestrator starts at "image pulled".

## Hard-won talking points (each one was a real bug I debugged)

1. **Async control plane.** `az` CLI failed with a network traceback, but
   `az ... list` showed the resource provisioned fine. *A failed CLI
   command ≠ a failed cloud operation.* Query actual state; design ops to
   be idempotent and `--no-wait` + poll.
2. **Secrets are read at process start.** Fixing a secret doesn't fix a
   running container — you must roll/restart it. A no-op `update` won't
   trigger that restart.
3. **Imperative config drift.** `az containerapp update --set-env-vars`
   can drop the env vars you don't re-list. Re-declare the full desired
   state — the argument for declarative IaC / Kubernetes manifests.
4. **Host-based ingress routing.** Azure Container Apps' ingress routes by
   `Host`. nginx forced `Host: $host` (client host) so the backend app
   couldn't be matched → generic 404 while the backend was healthy. Fix:
   send `$proxy_host`. The same image needed *no change* on Kubernetes
   because ClusterIP routing isn't Host-based — know your platform.
5. **Stateful vs stateless.** Containers are disposable; the database is
   not. Moved Mongo out of a container into managed Cosmos DB for the
   cloud deployment; isolated it behind a PVC on Kubernetes.
6. **Cosmos Mongo specifics.** `retrywrites=false` is mandatory (RU model
   has no retryable writes); TLS on :10255; DB name in the URI path.
7. **Security boundary.** Only the frontend has external ingress; backend
   + AI + DB are internal-only. Attack surface = one endpoint.
8. **Immutable, traceable deploys.** Deploy by commit-SHA image tag, not
   `:latest`, so what's running maps to an exact commit (and rollback is
   trivial).

## Run it

- Local: `docker compose up -d --build` → http://localhost:8080
- Kubernetes: see [k8s/README.md](k8s/README.md)
- Cloud teardown (avoid charges): `az group delete --name takwira-rg --yes --no-wait`
