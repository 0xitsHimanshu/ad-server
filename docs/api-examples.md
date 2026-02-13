# API Examples

## Login

```bash
curl -X POST http://localhost:8080/v1/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"admin@dsp.local","password":"admin123"}'
```

## Create Campaign

```bash
curl -X POST http://localhost:8080/v1/campaigns \
  -H "authorization: Bearer <TOKEN>" \
  -H 'content-type: application/json' \
  -d '{
    "advertiserId":"user_adv_1",
    "name":"Summer Promo",
    "objective":"Conversions",
    "dailyBudgetMicros":100000000,
    "totalBudgetMicros":1000000000,
    "startAt":"2026-02-13T00:00:00.000Z",
    "endAt":"2026-03-13T00:00:00.000Z"
  }'
```

## Ingest Tracking Event

```bash
curl -X POST http://localhost:8080/v1/tracking/events \
  -H 'content-type: application/json' \
  -d '{
    "eventType":"click",
    "timestamp":"2026-02-13T10:00:00.000Z",
    "requestId":"req_123",
    "campaignId":"cmp_demo",
    "adGroupId":"ag_demo",
    "creativeId":"cr_demo",
    "costMicros":1200
  }'
```

## OpenRTB Bid Request

```bash
curl -X POST http://localhost:8090/openrtb/bid \
  -H 'content-type: application/json' \
  -d '{
    "id":"auction_1",
    "imp":[{"id":"imp_1","bidfloor":1.0}],
    "device":{"geo":{"country":"USA"}}
  }'
```
