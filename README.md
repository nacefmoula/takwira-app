<div align="center">

# ⚽ Takwira

**A full-stack football match-making platform** — find players, organize matches, build teams, chat in real time, and get AI lineup suggestions.

[![CI/CD](https://github.com/nacefmoula/takwira-app/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/nacefmoula/takwira-app/actions/workflows/ci-cd.yml)
![Angular](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-007396?logo=openjdk&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-ready-326CE5?logo=kubernetes&logoColor=white)
![Azure](https://img.shields.io/badge/Azure-Container%20Apps-0078D4?logo=microsoftazure&logoColor=white)

</div>

---

## Overview

Takwira is a production-shaped, multi-service web application. It is **containerized**, ships through a **CI/CD pipeline**, and has been deployed and verified end-to-end on **two orchestrators**: Azure Container Apps (cloud) and Kubernetes (via `kind` locally, AKS-ready).

| Tier | Technology | Responsibility |
|------|-----------|----------------|
| **Frontend** | Angular 20 · nginx | SPA + reverse proxy; the only public entrypoint |
| **Backend** | Spring Boot 3.5 · Java 17 | REST API, JWT auth, WebSocket messaging |
| **AI service** | Flask · gunicorn | Lineup suggestion microservice |
| **Database** | MongoDB 7 / Azure Cosmos DB | Persistence (managed in the cloud) |

## Architecture

```
                        ┌──────────────────────────────┐
   Browser ── HTTPS ───▶ │  Frontend  (Angular + nginx) │   ◀── only public surface
                        │  · serves the SPA            │
                        │  · reverse-proxies /api, /ws │
                        └───────────────┬──────────────┘
                                        │  private network
                          ┌─────────────┴─────────────┐
                          ▼                            ▼
                 ┌───────────────────┐      ┌────────────────────┐
                 │  Backend (Spring) │      │  AI service (Flask) │   internal-only
                 │  JWT · WebSocket  │      └────────────────────┘
                 └─────────┬─────────┘
                           ▼
                 ┌───────────────────┐
                 │  MongoDB          │   stateful, isolated
                 │  (managed in prod)│
                 └───────────────────┘
```

**Security boundary:** only the frontend is publicly reachable. The backend, AI service, and database run on the private network and are never exposed to the internet — the attack surface is a single endpoint.

## Highlights

- 🐳 **One-command local stack** — `docker compose up` brings up all four services with health checks and a persistent volume.
- 🔄 **CI/CD** — GitHub Actions builds and tests every push, then publishes versioned images to GHCR (tagged with the commit SHA for traceable, rollback-friendly deployments).
- ☁️ **Cloud deployment** — runs on Azure Container Apps with a managed Cosmos DB, secrets in the platform secret store, and an internal/external ingress split.
- ☸️ **Kubernetes-native** — declarative manifests (Deployments, Services, Ingress, Secret, PVC) validated on `kind`, ready for AKS.
- 🔐 **12-factor configuration** — the *same* image runs in local, cloud, and Kubernetes; only environment variables change.

## Quick start (Docker — recommended)

```bash
docker compose up -d --build
```

| Service | URL |
|---------|-----|
| Web app | http://localhost:8080 |
| Backend API | http://localhost:8081/api |
| AI service | http://localhost:5000 |

Stop with `docker compose down` (add `-v` to also drop the MongoDB volume).

### Configuration

The stack runs out of the box with safe defaults. For real secrets, create a git-ignored `.env` next to `docker-compose.yml`:

```env
JWT_SECRET=<long-random-base64-secret>
OPENWEATHERMAP_API_KEY=
FOOTBALL_API_TOKEN=
HUGGINGFACE_API_KEY=
```

## Run locally (development)

**Prerequisites:** JDK 17+, Maven, Node 20+, a running MongoDB.

```bash
# MongoDB (if you don't already have one)
docker run -d --name takwira-mongo -p 27017:27017 mongo:7

# Backend  → http://localhost:8081
cd backend && mvn spring-boot:run

# Frontend → http://localhost:4200  (proxies /api → :8081)
cd frontend/football-matchup-frontend && npm install && npm start

# AI service → http://localhost:5000
cd flask-ai-service && pip install -r requirements.txt && python app.py
```

## Run on Kubernetes

Declarative manifests under [`k8s/`](k8s/), validated locally on `kind` (no cloud cost). See [k8s/README.md](k8s/README.md) for the full walkthrough.

```bash
kind create cluster --name takwira --config kind-config.yaml
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
kubectl apply -f k8s/
```

## API quickstart

```bash
# Register
curl -X POST localhost:8081/api/auth/signup -H 'Content-Type: application/json' \
  -d '{"username":"demo","email":"demo@takwira.tn","password":"Demo1234!","firstName":"Demo","lastName":"User"}'

# Login → returns a JWT  (note: the endpoint is /signin)
curl -X POST localhost:8081/api/auth/signin -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"Demo1234!"}'
```

A Postman collection is available at [`backend/Football-Matchup-API.postman_collection.json`](backend/Football-Matchup-API.postman_collection.json).

## CI/CD pipeline

[`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) runs on every push and pull request:

| Job | What it does |
|-----|--------------|
| **backend** | Maven build & test, uploads the jar artifact |
| **frontend** | `npm ci`, headless unit tests, production build |
| **docker** | On `main`: builds & pushes all three images to GHCR, tagged `latest` **and** `<commit-sha>` |

The container registry is the handoff point between CI and any orchestrator: CI ends at *"image pushed"*; Docker Compose, Kubernetes, and Azure Container Apps all start at *"image pulled"* — the exact same artifact in every environment.

## Project structure

```
backend/                     Spring Boot API (Maven)
frontend/football-matchup-frontend/   Angular 20 SPA + nginx
flask-ai-service/            Flask lineup microservice
k8s/                         Kubernetes manifests
.github/workflows/           CI/CD pipeline
docker-compose.yml           Local multi-service stack
kind-config.yaml             Local Kubernetes cluster config
INTERVIEW.md                 Architecture & engineering deep-dive
```

## Further reading

- **[INTERVIEW.md](INTERVIEW.md)** — architecture rationale, the deployment story, and the engineering decisions/trade-offs behind it.
- **[k8s/README.md](k8s/README.md)** — Kubernetes deployment, access, and teardown.
