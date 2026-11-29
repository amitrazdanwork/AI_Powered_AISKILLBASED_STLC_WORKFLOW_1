# Manual Test Suite — US 1214567 (POST /pet)

| Test ID | Req ID | Priority | Title | Preconditions | Test Steps | Test Data | Expected Result |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| TC-API-001 | REQ-01 | P0 | Add pet with required fields | Valid api_key | 1. POST /pet {name,photoUrls} 2. Inspect response | {"name":"qa.dog.<ts>","photoUrls":["https://example.test/qa/dog1.jpg"]} | HTTP 200/201; JSON; name echoed |
| TC-API-002 | REQ-02 | P0 | Add pet with all optional fields | Valid api_key | 1. POST /pet full payload 2. Inspect echo | {"name":"qa.cat.full.<ts>","photoUrls":["https://example.test/qa/cat1.jpg"],"category":{"id":1214567,"name":"cats"},"tags":[{"id":1,"name":"qa"}],"status":"available"} | HTTP 200/201; echoes category/tags/status |
| TC-API-003 | REQ-03 | P0 | Missing required name returns 405 | Valid api_key | 1. POST /pet without name | {"photoUrls":["https://example.test/qa/x.jpg"]} | HTTP 405 |
| TC-API-004 | REQ-04 | P0 | Missing required photoUrls returns 405 | Valid api_key | 1. POST /pet without photoUrls | {"name":"qa.nophoto.<ts>"} | HTTP 405 |
| TC-API-005 | REQ-05 | P0 | Malformed JSON returns 405 | Valid api_key | 1. POST /pet raw malformed body | {"name": broken | HTTP 405 |
| TC-API-006 | REQ-06 | P1 | Response Content-Type is JSON | Valid api_key | 1. POST /pet valid 2. Check headers | {"name":"qa.ct.<ts>","photoUrls":["https://example.test/qa/ct.jpg"]} | Content-Type application/json |
| TC-API-007 | REQ-07 | P1 | Response echoes created pet fields | Valid api_key | 1. POST /pet 2. Compare echo | {"name":"qa.echo.<ts>","photoUrls":["https://example.test/qa/echo.jpg"]} | Response name & photoUrls match request |
| TC-API-008 | REQ-08 | P1 | Auto-generates id when omitted | Valid api_key | 1. POST /pet without id 2. Inspect id | {"name":"qa.id.<ts>","photoUrls":["https://example.test/qa/id.jpg"]} | Response has non-empty id |
| TC-API-009 | REQ-09 | P1 | Accepts status enum values | Valid api_key | 1. POST /pet status=pending | {"name":"qa.pend.<ts>","photoUrls":["https://example.test/qa/p.jpg"],"status":"pending"} | HTTP 200/201; status echoed |
| TC-API-010 | REQ-10 | P1 | Empty photoUrls rejected | Valid api_key | 1. POST /pet empty photoUrls | {"name":"qa.empty.<ts>","photoUrls":[]} | HTTP 405 |
| TC-API-011 | REQ-11 | P0 | Valid api_key accepted | Valid api_key | 1. POST /pet with header | {"name":"qa.auth.<ts>","photoUrls":["https://example.test/qa/a.jpg"]} | HTTP 200/201 |
| TC-API-012 | REQ-12 | P0 | Missing api_key rejected | No api_key header | 1. POST /pet without api_key | {"name":"qa.noauth.<ts>","photoUrls":["https://example.test/qa/na.jpg"]} | HTTP 401 |
| TC-API-013 | REQ-13 | P1 | Invalid api_key rejected | Invalid api_key | 1. POST /pet bad key | {"name":"qa.badauth.<ts>","photoUrls":["https://example.test/qa/ba.jpg"]} | HTTP 403 |
| TC-API-014 | REQ-14 | P2 | Special chars/unicode in name | Valid api_key | 1. POST /pet unicode name | {"name":"qa.名前.<ts>","photoUrls":["https://example.test/qa/u.jpg"]} | HTTP 200/201; name preserved |
| TC-API-015 | REQ-15 | P1 | Created pet retrievable via GET | Valid api_key | 1. POST /pet 2. GET /pet/{id} | {"name":"qa.get.<ts>","photoUrls":["https://example.test/qa/g.jpg"]} | GET returns 200 with pet |
| TC-API-016 | REQ-16 | P2 | Large payload handled | Valid api_key | 1. POST /pet many tags | {"name":"qa.big.<ts>","photoUrls":["https://example.test/qa/b.jpg"],"tags":[{"id":1,"name":"t1"},{"id":2,"name":"t2"}]} | HTTP 200/201 |
| TC-API-017 | REQ-17 | P2 | Wrong method not treated as add | Valid api_key | 1. GET /pet (list) | none | GET does not create a pet |
| TC-API-018 | REQ-18 | P2 | XML content-type handled | Valid api_key | 1. POST /pet XML body | <pet><name>qa.x</name></pet> | 405 or handled (not 500) |
| TC-API-019 | REQ-19 | P1 | Unique id per create | Valid api_key | 1. POST /pet twice 2. Compare ids | {"name":"qa.uid.<ts>","photoUrls":["https://example.test/qa/uid.jpg"]} | Two different ids |
| TC-API-020 | REQ-20 | P1 | Repeated creates distinct records | Valid api_key | 1. POST /pet 3x | {"name":"qa.rep.<ts>","photoUrls":["https://example.test/qa/r.jpg"]} | 3 distinct ids |
| TC-API-021 | REQ-21 | P2 | Category nested shape validated | Valid api_key | 1. POST /pet with category | {"name":"qa.cat2.<ts>","photoUrls":["https://example.test/qa/c.jpg"],"category":{"id":2,"name":"dogs"}} | HTTP 200/201; category echoed |
| TC-API-022 | REQ-22 | P2 | Tags array shape validated | Valid api_key | 1. POST /pet with tags | {"name":"qa.tags.<ts>","photoUrls":["https://example.test/qa/t.jpg"],"tags":[{"id":9,"name":"vip"}]} | HTTP 200/201; tags echoed |