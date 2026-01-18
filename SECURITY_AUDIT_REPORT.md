# Security Audit Report (Local Review)

Date: 2026-01-18

This report is a practical, code-informed security review of the repository. It is based on:
- Manual inspection of security-relevant backend and frontend code.
- Pattern-based scanning for common vulnerability classes (secrets, CORS/auth issues, XSS patterns, unsafe networking/file operations).
- Dependency CVE checks via Maven dependency listing + CVE scan, and `npm audit`.

## Highest Priority Findings

### 1) Overly-permissive CORS (Critical)
- Global CORS configuration allows any origin ("*") while also allowing credentials.
- This is a common misconfiguration and can lead to cross-origin abuse when apps evolve (cookies, auth headers, or future endpoints).

Files:
- `backend/src/main/java/com/football/matchup/config/WebSecurityConfig.java`

### 2) WebSocket allowed origins are unrestricted (High)
- WebSocket endpoints accept connections from any origin.

Files:
- `backend/src/main/java/com/football/matchup/config/WebSocketConfig.java`

### 3) Multiple controllers explicitly allow `@CrossOrigin("*")` (High)
- These controller-level annotations can override more restrictive global CORS, and expose endpoints unintentionally.

Files:
- `backend/src/main/java/com/football/matchup/controller/TeamController.java`
- `backend/src/main/java/com/football/matchup/controller/WeatherController.java`
- `backend/src/main/java/com/football/matchup/controller/NotificationController.java`
- `backend/src/main/java/com/football/matchup/controller/DatabaseAdminController.java`

## Dependency Vulnerabilities

### Backend (Maven)
- CVE scan reports multiple known issues in the current dependency set.
- Biggest driver is that the project is pinned to Spring Boot `3.2.0` (with Spring Framework `6.1.1` and embedded Tomcat `10.1.16`).

Recommendation:
- Upgrade Spring Boot to the latest available patch release in the 3.2.x line (or newer supported line). This usually pulls in fixed Spring Framework + Tomcat versions.

### Frontend (npm)
- `npm audit --omit=dev` reports HIGH severity advisories for Angular 20 ranges.

Recommendation:
- Upgrade Angular packages to a patched release and re-run `npm audit`.

## Medium / Low Priority Code Findings

### 4) JWT secret default fallback + format mismatch (Medium)
- `jwt.secret` has a default fallback value, but the JWT code expects Base64 for decoding.
- In production, secrets should be required (no fallback) and sufficiently random.

Files:
- `backend/src/main/resources/application.properties`
- `backend/src/main/java/com/football/matchup/security/JwtUtils.java`

### 5) Potential HTML injection surface in Quiz Bot UI (Medium)
- The UI renders bot responses via `[innerHTML]`.
- Angular sanitizes HTML by default, which helps, but rendering untrusted HTML is still higher risk than rendering plain text.

Files:
- `frontend/football-matchup-frontend/src/app/components/quiz-bot/quiz-bot.component.ts`

### 6) External URL construction without encoding (Low)
- Weather API URL uses unencoded `location` in the query string.

Files:
- `backend/src/main/java/com/football/matchup/service/WeatherService.java`

## Next Steps

If you want, I can apply a “local-only hardening” patch set that:
- Uses `cors.allowed-origins` consistently (no wildcards) for HTTP + WebSocket.
- Removes/limits `@CrossOrigin("*")` annotations.
- Requires a proper JWT secret via environment variable.
- Changes quiz bot rendering to safe text rendering (no `[innerHTML]`).
