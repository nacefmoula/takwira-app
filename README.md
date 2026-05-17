# Takwira — Football Matchup

Full-stack football match-making platform.

| Layer | Tech | Port |
|-------|------|------|
| Frontend | Angular 20 (served by nginx in prod) | 4200 (dev) / 8080 (docker) |
| Backend | Spring Boot 3.5, Java 17, JWT, WebSocket | 8081 |
| Database | MongoDB | 27017 |
| AI service | Flask (lineup suggestions) | 5000 |

## Run with Docker (recommended)

```bash
docker compose up -d --build
```

- App:        http://localhost:8080
- Backend API: http://localhost:8081/api
- AI service:  http://localhost:5000

Stop: `docker compose down` (add `-v` to also drop the Mongo volume).

### Configuration

Compose works out of the box with safe defaults. For real secrets, create a
`.env` file next to `docker-compose.yml` (git-ignored):

```env
JWT_SECRET=<long-random-base64-secret>
OPENWEATHERMAP_API_KEY=
FOOTBALL_API_TOKEN=
HUGGINGFACE_API_KEY=
```

## Run locally (development)

Prereqs: JDK 17+, Maven, Node 20+, a running MongoDB.

```bash
# MongoDB (if you don't have one)
docker run -d --name takwira-mongo -p 27017:27017 mongo:7

# Backend
cd backend && mvn spring-boot:run

# Frontend (proxies /api -> :8081)
cd frontend/football-matchup-frontend && npm install && npm start

# AI service
cd flask-ai-service && pip install -r requirements.txt && python app.py
```

Frontend dev server: http://localhost:4200

## API quickstart

```bash
# Register
curl -X POST localhost:8081/api/auth/signup -H 'Content-Type: application/json' \
  -d '{"username":"demo","email":"demo@takwira.tn","password":"Demo1234!","firstName":"Demo","lastName":"User"}'

# Login (returns JWT) — note the endpoint is /signin
curl -X POST localhost:8081/api/auth/signin -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"Demo1234!"}'
```

## CI/CD

`.github/workflows/ci-cd.yml` runs on every push / PR to `main`:

1. **backend** — Maven build & test, uploads the jar
2. **frontend** — npm ci, headless unit tests, production build
3. **docker** — on push to `main`, builds and pushes all three images to GHCR
