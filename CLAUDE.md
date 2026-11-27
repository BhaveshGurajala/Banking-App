# Banking-App

Learning/portfolio project: 7 Spring Boot microservices + React (Vite) frontend, run with Docker Compose.
Owner is learning: explain simply, concise, natural language. Do NOT git commit/push unless asked.

## Architecture
Spring Boot 4.1.0, Spring Cloud 2025.1.2. MySQL, Kafka (topic `transaction-events`) + Zookeeper.
Services: discovery-server (Eureka), config-server (git-backed `config-repo`), api-gateway (WebFlux, JWT GlobalFilter, CORS),
auth-service, account-service, transaction-service (Feign + Resilience4j, Kafka producer, optimistic locking), notification-service (Kafka consumer).
Config uses placeholders like `${EUREKA_HOST:localhost}` so the same config works locally and in Docker.

## Run
- Everything: `docker-compose up --build` (10 containers: mysql, zookeeper, kafka + 7 services). Stop: `docker-compose down`.
- Frontend: `cd frontend && npm install && npm run dev`.
- Known issue (startup race): config-server is "started" before ready, so dependents may fail first boot.
  Workaround: `docker-compose restart auth-service account-service transaction-service notification-service api-gateway`.
  Proper fix (deferred): config-server `/actuator/health` healthcheck + `condition: service_healthy`.

## Frontend conventions (frontend/src)
- React + Vite (JS), react-router-dom, Axios instance (`api/axiosInstance.js`) adds `Authorization: Bearer <token>` from localStorage.
- Auth split in 3 files (AuthContextObject.js, AuthContext.jsx, useAuth.js) for the react-refresh lint rule.
- Route guards: ProtectedRoute / PublicRoute. Errors via `extractErrorMessage`.
- One CSS file per page/component; shared dark-theme variables + classes (.card .input .button .button-secondary .error-text .text-muted .link) in index.css.
- Hooks: useAccounts (GET /api/accounts/user/{username}, returns accounts/loading/error/refetch), useTransactions.
- SuccessModal takes `title`, `message`, `onClose`. SkeletonList takes `rows` and renders its own `.card`. `extractErrorMessage(err, fallback)`.
- API: POST /api/transactions/transfer, /deposit (withdraw exists in backend but is NOT in the UI); GET /api/transactions/account/{accountNumber}.

## UI redesign (based on the "MyBank" reference image) — STATUS
Layout: left Sidebar (Dashboard, Accounts, Transfers, Transactions, Settings) + Topbar + Outlet.
Pages: Dashboard (total balance w/ eye toggle, quick actions, accounts + recent transactions), Accounts (cards + create), Transfers (tabs: Transfer | Add Money via `?tab=add-money`),
Transactions (all, newest first), Settings (placeholder: avatar, username, logout).
Intentionally NOT built (no backend support): bill pay, beneficiaries, spending overview donut.
Status: APPLIED (Nov 27, 2026). Old Navbar, Deposit and Transfer pages were removed; WithDraw.jsx is kept but unlinked.
To check after changes: `npm run lint`, `npm run dev`, then log in and click through every sidebar item (balance eye toggle, Transfer, Add Money via `/transfers?tab=add-money`).
Not yet tested in a browser by Claude. Update README to mention the new pages.

## Features added (Nov 27, 2026)
- Notifications: notification-service now persists Kafka events (table `notifications`, DB `bankapp_notification`); GET /api/notifications?accounts=a,b and PUT /api/notifications/read?accounts=a,b via the gateway. Frontend bell in Topbar polls every 15s.
- Withdraw tab on Transfers page (WithDraw.jsx removed). Dashboard has a Withdraw quick action.
- Freeze/unfreeze: PUT /api/accounts/{n}/freeze|unfreeze (owner only, checked from JWT). Debit/credit on non-ACTIVE accounts -> 409 with message. Accounts page has the buttons.
- IMPORTANT: config-server reads config from GitHub `main` (not the local folder), so config-repo edits only apply after being pushed.

## Next ideas
healthcheck fix above; README update for redesign.
