# Takwira

Find players, build teams, organize football matches and chat live. I built it during my internship at 9antra.tn, in summer 2025, and deployed it on Azure.

![Home page of Takwira, with buttons to find or create a match](docs/home.jpg)

## What it does

- **Matches**: create one, join one, see the results.
- **Teams and groups**: public or by invitation.
- **Messages**: private and group chat, live over WebSocket.
- **Quiz bot**: questions about football, answered by a language model.

The lineup suggestion is only a placeholder for now: the service answers with a fixed list.

## Architecture

```mermaid
flowchart LR
  user([Browser]) -->|HTTPS| front["Website<br/>Angular and nginx"]
  subgraph private["Private network"]
    api["API<br/>Spring Boot"]
    lineup["Lineup service<br/>Flask"]
    db[("MongoDB")]
  end
  front --> api
  api --> lineup
  api --> db
```

On Azure, only the website can be reached from outside, and Cosmos DB takes the place of MongoDB. The same images run on a laptop, on Kubernetes and on Azure Container Apps; only the settings change.

## Run it

With Docker:

```bash
docker compose up -d --build
```

The website is on http://localhost:8080 and the API on http://localhost:8081/api. `docker compose down` stops everything; add `-v` to erase the data too.

The API works without any key. To turn on the weather, the results and the quiz bot, create a `.env` file next to `docker-compose.yml`:

```env
JWT_SECRET=<long random Base64 secret>
OPENWEATHERMAP_API_KEY=
FOOTBALL_API_TOKEN=
HUGGINGFACE_API_KEY=
```

`JWT_SECRET` must be set for anything other than a local trial.

<details>
<summary>Without Docker, or on Kubernetes</summary>

You need JDK 17, Maven, Node 20 and MongoDB.

```bash
docker run -d --name takwira-mongo -p 27017:27017 mongo:7
(cd backend && mvn spring-boot:run)                                          # http://localhost:8081
(cd frontend/football-matchup-frontend && npm install && npm start)          # http://localhost:4200
(cd flask-ai-service && pip install -r requirements.txt && python app.py)    # http://localhost:5000
```

For a local Kubernetes cluster with `kind`, follow [k8s/README.md](k8s/README.md).

</details>

## Delivery

GitHub Actions builds the API and the website on each change, and runs the tests of the website. On `main` it also publishes three images, named after the commit, so that any version can be put back.

## What I learned

[INTERVIEW.md](INTERVIEW.md) tells the real problems of the deployment and how I solved them. One example: the API was healthy but every request answered 404, because Azure chooses the application from the `Host` header and nginx was sending the wrong one.

## What I would do next

- Tests for the API: today only the website has some.
- Close the test routes that are still open to everyone.
- A real lineup suggestion.

## Folders

| Folder | Content |
|---|---|
| `backend` | API, with a [Postman collection](backend/Football-Matchup-API.postman_collection.json) |
| `frontend/football-matchup-frontend` | Website |
| `flask-ai-service` | Lineup service |
| `k8s` | Kubernetes files |
