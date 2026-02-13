# DSP System Design

## Services

- `control-plane`: CRUD, auth, UTM, reporting, integration orchestration.
- `bidder`: OpenRTB decision path with strict latency budget.
- `event-ingest` (next step): stream-normalizes impression/click/conversion/win events.
- `adapter-worker` (next step): outbound SSP REST/OpenRTB integrations with retry queues.

## Datastores

- `Postgres`: campaign config and partner configs.
- `Redis`: hot keys for pacing, budgets, targeting snapshots.
- `Redpanda/Kafka`: durable event backbone.
- `Warehouse`: OLAP analytics (BigQuery/Snowflake).

## Bidding Latency Envelope

- Parse + validation: <= 2 ms
- Targeting + budget checks in Redis: <= 5 ms
- Creative selection: <= 2 ms
- Response serialization + egress: <= 3 ms
- Total budget: <= 15 ms p95 under normal load

## Fault Tolerance

- Stateless services horizontally scaled via Kubernetes HPA.
- Kafka retry topics and dead-letter topics for failed events.
- Circuit breakers and timeout policies per SSP endpoint.
- Graceful degradation in bidder when non-critical dependencies fail.

## Compliance Controls

- Pseudonymous user IDs only in bid/tracking paths.
- Regional storage policy and retention TTLs.
- Data Subject Request workflow API planned (`/privacy/delete`, `/privacy/export`).
