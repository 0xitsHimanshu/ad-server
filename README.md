# DSP Ad Server (Implementation Starter)

Production-oriented Demand-Side Platform starter with two services:

- `control-plane`: Auth, campaign management, UTM generation, tracking ingest, reporting, SSP export hooks.
- `bidder`: Low-latency OpenRTB bidding endpoint + win-notification ingestion.

## 1) Architecture (Textual Diagram)

1. `API Gateway` routes external traffic to control-plane and bidder.
2. `Control-Plane Service` manages users, campaigns, ad groups, creatives, UTM templates, and reporting APIs.
3. `Bidder Service` handles `/openrtb/bid` requests with budget/targeting hooks.
4. `Redis` stores hot-state (budgets, pacing, frequency caps, targeting snapshots).
5. `Postgres` stores relational campaign config + canonical metadata.
6. `Kafka/Redpanda` receives tracking and bid lifecycle events.
7. `Warehouse` (BigQuery/Snowflake) receives stream-processed events for analytics dashboards.
8. `Observability` via Prometheus/Grafana/OpenTelemetry and structured logs.

## 2) Implemented Components

- JWT auth + RBAC (`admin`, `advertiser`)
- Campaign hierarchy endpoints (`campaign -> ad_group -> creative`)
- UTM template creation + deterministic UTM URL generation
- Tracking ingest endpoint + summary metrics (CTR, CPA, ROAS)
- SSP campaign export queue stub
- OpenRTB bid request/response and win notification endpoints
- SQL schema for OLTP data model
- Dockerized local stack with Postgres, Redis, Redpanda, control-plane, bidder

## 3) API Endpoints (Current)

Base URL control-plane: `http://localhost:8080/v1`

- `POST /auth/login`
- `GET /campaigns`
- `POST /campaigns`
- `POST /ad-groups`
- `POST /creatives`
- `POST /utm-templates`
- `POST /creatives/:creativeId/utm-link`
- `POST /tracking/events`
- `GET /reports/summary`
- `POST /ssps/push-campaign`

Base URL bidder: `http://localhost:8090`

- `POST /openrtb/bid`
- `GET /win`

## 4) UTM Generation Logic

Implemented in `packages/shared/src/index.ts` via `appendUtmParams()`:

- Required: `utm_source`, `utm_medium`, `utm_campaign`
- Optional: `utm_term`
- Unique per ad entity through content fallback:
  - `utm_content = <ad_group_slug>_<creative_slug>` when template content is not provided

## 5) OpenRTB Flow (Implemented Skeleton)

1. SSP sends OpenRTB bid request to `POST /openrtb/bid`.
2. Bidder validates payload and chooses bid price.
3. Bidder returns OpenRTB response with `nurl` win-notification URL.
4. SSP calls `GET /win` on auction win.
5. Win and event data are ready to be forwarded to Kafka/warehouse pipeline.

## 6) Security and Compliance Baseline

- JWT auth on management APIs
- RBAC enforcement
- Containerized network boundaries
- TLS and KMS-backed encryption should be added at ingress/cloud layer
- GDPR/CCPA readiness points:
  - event pseudonymization
  - consent flags in tracking payload
  - retention windows and deletion workflows

## 7) Run Locally

```bash
npm install
npm run build
docker compose up --build
```

Health checks:

```bash
curl http://localhost:8080/healthz
curl http://localhost:8090/healthz
```

Demo credentials:

- `admin@dsp.local` / `admin123`
- `advertiser@dsp.local` / `advertiser123`

## 8) Scale Path to Production

1. Replace in-memory stores with Postgres + Redis repositories.
2. Add Kafka producers in control-plane tracking/bid lifecycle paths.
3. Introduce budget pacing + frequency capping in bidder hot path.
4. Implement SSP adapter framework with retries, DLQ, per-partner rate limiting.
5. Add idempotency keys, request signing, and webhook verification.
6. Add multi-region deployment and active-active bidder pools.

## 9) Route Verification Assets

- Systematic test plan: `/Users/himanshuyadav/Desktop/ad-server-codex/docs/route-test-plan.md`
- Postman collection: `/Users/himanshuyadav/Desktop/ad-server-codex/docs/postman/dsp-local.postman_collection.json`
- Postman environment: `/Users/himanshuyadav/Desktop/ad-server-codex/docs/postman/dsp-local.postman_environment.json`
