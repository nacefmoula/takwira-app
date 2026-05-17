# ---- Build stage ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production

# ---- Runtime stage ----
FROM nginx:1.27-alpine
# nginx's entrypoint renders /etc/nginx/templates/*.template with envsubst.
# NGINX_ENVSUBST_FILTER limits substitution to BACKEND_URL so nginx's own
# runtime vars ($host, $uri, ...) are left untouched.
ENV BACKEND_URL=http://backend:8081
ENV NGINX_ENVSUBST_FILTER=BACKEND_URL
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/takwira-frontend/browser /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://localhost/ >/dev/null 2>&1 || exit 1
