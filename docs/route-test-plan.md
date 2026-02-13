# Route Test Plan (Systematic)

This plan validates control-plane and bidder APIs end-to-end in a deterministic order.

## 1. Preconditions

1. Install dependencies and build:
```bash
npm install
npm run build
```
2. Start services (one of the following):
```bash
# Option A: local node
npm run dev
npm run dev:bidder

# Option B: docker compose
docker compose up --build
```
3. Verify health:
```bash
curl http://localhost:8080/healthz
curl http://localhost:8090/healthz
```

## 2. Test Data and Accounts

- Admin: `admin@dsp.local` / `admin123`
- Advertiser: `advertiser@dsp.local` / `advertiser123`
- Base URLs:
  - Control Plane: `http://localhost:8080`
  - Bidder: `http://localhost:8090`

## 3. Execution Order

Run these in sequence to preserve dependent IDs (`campaignId`, `adGroupId`, `creativeId`, `utmTemplateId`).

1. `POST /v1/auth/login` as admin
- Expect `200`
- Save `adminToken`

2. `POST /v1/auth/login` as advertiser
- Expect `200`
- Save `advertiserToken`

3. `POST /v1/campaigns` as advertiser
- Expect `201`
- Save `campaignId`

4. `POST /v1/ad-groups` as advertiser
- Expect `201`
- Save `adGroupId`

5. `POST /v1/creatives` as advertiser
- Expect `201`
- Save `creativeId`

6. `POST /v1/utm-templates` as advertiser
- Expect `201`
- Save `utmTemplateId`

7. `POST /v1/creatives/:creativeId/utm-link` as advertiser
- Expect `200`
- Verify URL contains: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`

8. `POST /v1/tracking/events` (impression)
- Expect `202`

9. `POST /v1/tracking/events` (click)
- Expect `202`

10. `POST /v1/tracking/events` (conversion)
- Expect `202`

11. `GET /v1/reports/summary?campaignId=<campaignId>` as advertiser
- Expect `200`
- Validate numeric fields: `impressions`, `clicks`, `conversions`, `ctr`, `cpaMicros`, `roas`
- Expected baseline after steps 8-10:
  - impressions >= 1
  - clicks >= 1
  - conversions >= 1
  - ctr > 0

12. `POST /v1/ssps/push-campaign` as admin
- Expect `202`
- Validate `queued: true`

13. `POST /openrtb/bid`
- Expect `200`
- Validate OpenRTB response structure: `id`, `seatbid[0].bid[0].price`, `nurl`

14. `GET /win?bidid=<bidId>&price=<bidPrice>`
- Expect `200`
- Validate `{ "ok": true }`

## 4. Negative and RBAC Tests

1. Invalid login credentials:
- `POST /v1/auth/login` with wrong password
- Expect `401`

2. Protected endpoint without token:
- `POST /v1/campaigns` without `Authorization`
- Expect `401`

3. Admin-only endpoint with advertiser token:
- `POST /v1/ssps/push-campaign` with advertiser token
- Expect `403`

4. Invalid bidder request:
- `POST /openrtb/bid` with empty `imp` array
- Expect `400`

## 5. Pass/Fail Criteria

- All positive-path routes return expected HTTP status and required fields.
- All negative-path routes reject as expected (`401/403/400`).
- UTM generation includes required query parameters.
- Report reflects tracked events and exposes key metrics.
- Bidder returns valid bid response and accepts win notification.

## 6. Recommended Automation

Use the collection at:
- `/Users/himanshuyadav/Desktop/ad-server-codex/docs/postman/dsp-local.postman_collection.json`

Run with Postman Collection Runner in listed order. Keep `Persist Variables` enabled.
