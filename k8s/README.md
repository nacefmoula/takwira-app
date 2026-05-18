# Takwira on Kubernetes (local `kind`)

Declarative manifests mirroring the Azure Container Apps topology:
frontend is the only public entrypoint (Ingress); backend, AI and Mongo
are cluster-internal (ClusterIP). Images are pulled from GHCR.

| Layer | Kind | Exposure |
|-------|------|----------|
| frontend | Deployment + Service + Ingress | public (Ingress) |
| backend | Deployment + Service + Secret | internal (ClusterIP) |
| ai | Deployment + Service | internal (ClusterIP) |
| mongo | Deployment + Service + PVC | internal (ClusterIP) |

## Run

```bash
# 1. Create the cluster (maps host :80/:443 to the ingress controller)
kind create cluster --name takwira --config kind-config.yaml

# 2. Install the ingress-nginx controller
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
kubectl -n ingress-nginx wait --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller --timeout=120s

# 3. Deploy the app (order matters: namespace first)
kubectl apply -f k8s/

# 4. Watch it come up
kubectl -n takwira get pods -w
```

## Access

Add a hosts entry (or it resolves automatically — `localtest.me` -> 127.0.0.1):

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://takwira.localtest.me/
curl -X POST http://takwira.localtest.me/api/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"username":"k8sdemo","email":"k8s@takwira.tn","password":"Demo1234!","firstName":"K8s","lastName":"Demo"}'
```

If you skip the Ingress, port-forward instead:

```bash
kubectl -n takwira port-forward svc/takwira-frontend 8080:80
# -> http://localhost:8080
```

## Teardown

```bash
kind delete cluster --name takwira
```

## Notes

- `:latest` is used for a fast local demo. For traceable deployments,
  pin images to the commit SHA (the CI also publishes `:<sha>` tags).
- Mongo runs in-cluster here for self-containment. In production the
  database is a managed service (the Azure deployment uses Cosmos DB).
