# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: addPet.spec.ts >> TC-API-019 @REQ-19 @P1: Unique id per create
- Location: 1214567\Test_Design\automation\tests\addPet.spec.ts:120:1

# Error details

```
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not 9223372036854268000
```

# Test source

```ts
  25  | 
  26  | test('TC-API-004 @REQ-04 @P0: Missing required photoUrls returns 405', async ({ request }) => {
  27  |   const api = new PetApiPage(request);
  28  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.nophoto.${ts()}` } });
  29  |   PetApiPage.expectStatus(res, 405);
  30  | });
  31  | 
  32  | test('TC-API-005 @REQ-05 @P0: Malformed JSON returns 405', async ({ request }) => {
  33  |   const api = new PetApiPage(request);
  34  |   const res = await api.addPet({ apiKey: API_KEY, rawBody: '{"name": broken', body: undefined });
  35  |   PetApiPage.expectStatus(res, 405);
  36  | });
  37  | 
  38  | test('TC-API-006 @REQ-06 @P1: Response Content-Type is JSON', async ({ request }) => {
  39  |   const api = new PetApiPage(request);
  40  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.ct.${ts()}`, photoUrls: ['https://example.test/qa/ct.jpg'] } });
  41  |   PetApiPage.expectContentType(res, 'application/json');
  42  | });
  43  | 
  44  | test('TC-API-007 @REQ-07 @P1: Response echoes created pet fields', async ({ request }) => {
  45  |   const api = new PetApiPage(request);
  46  |   const name = `qa.echo.${ts()}`;
  47  |   const res = await api.addPet({ apiKey: API_KEY, body: { name, photoUrls: ['https://example.test/qa/echo.jpg'] } });
  48  |   const body = await res.json();
  49  |   expect(body.name).toBe(name);
  50  | });
  51  | 
  52  | test('TC-API-008 @REQ-08 @P1: Auto-generates id when omitted', async ({ request }) => {
  53  |   const api = new PetApiPage(request);
  54  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.id.${ts()}`, photoUrls: ['https://example.test/qa/id.jpg'] } });
  55  |   const body = await res.json();
  56  |   expect(body.id).toBeTruthy();
  57  | });
  58  | 
  59  | test('TC-API-009 @REQ-09 @P1: Accepts status enum values', async ({ request }) => {
  60  |   const api = new PetApiPage(request);
  61  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.pend.${ts()}`, photoUrls: ['https://example.test/qa/p.jpg'], status: 'pending' } });
  62  |   PetApiPage.expectStatusIn(res, [200, 201]);
  63  | });
  64  | 
  65  | test('TC-API-010 @REQ-10 @P1: Empty photoUrls rejected', async ({ request }) => {
  66  |   const api = new PetApiPage(request);
  67  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.empty.${ts()}`, photoUrls: [] } });
  68  |   PetApiPage.expectStatus(res, 405);
  69  | });
  70  | 
  71  | test('TC-API-011 @REQ-11 @P0: Valid api_key accepted', async ({ request }) => {
  72  |   const api = new PetApiPage(request);
  73  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.auth.${ts()}`, photoUrls: ['https://example.test/qa/a.jpg'] } });
  74  |   PetApiPage.expectStatusIn(res, [200, 201]);
  75  | });
  76  | 
  77  | test('TC-API-012 @REQ-12 @P0: Missing api_key rejected', async ({ request }) => {
  78  |   const api = new PetApiPage(request);
  79  |   const res = await api.addPet({ apiKey: null, body: { name: `qa.noauth.${ts()}`, photoUrls: ['https://example.test/qa/na.jpg'] } });
  80  |   PetApiPage.expectStatus(res, 401);
  81  | });
  82  | 
  83  | test('TC-API-013 @REQ-13 @P1: Invalid api_key rejected', async ({ request }) => {
  84  |   const api = new PetApiPage(request);
  85  |   const res = await api.addPet({ apiKey: 'invalid-key', body: { name: `qa.badauth.${ts()}`, photoUrls: ['https://example.test/qa/ba.jpg'] } });
  86  |   PetApiPage.expectStatus(res, 403);
  87  | });
  88  | 
  89  | test('TC-API-014 @REQ-14 @P2: Special chars/unicode in name', async ({ request }) => {
  90  |   const api = new PetApiPage(request);
  91  |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.名前.${ts()}`, photoUrls: ['https://example.test/qa/u.jpg'] } });
  92  |   PetApiPage.expectStatusIn(res, [200, 201]);
  93  | });
  94  | 
  95  | test('TC-API-015 @REQ-15 @P1: Created pet retrievable via GET', async ({ request }) => {
  96  |   const api = new PetApiPage(request);
  97  |   const create = await api.addPet({ apiKey: API_KEY, body: { name: `qa.get.${ts()}`, photoUrls: ['https://example.test/qa/g.jpg'] } });
  98  |   const created = await create.json();
  99  |   const get = await api.getPet(created.id, API_KEY);
  100 |   PetApiPage.expectStatus(get, 200);
  101 | });
  102 | 
  103 | test('TC-API-016 @REQ-16 @P2: Large payload handled', async ({ request }) => {
  104 |   const api = new PetApiPage(request);
  105 |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.big.${ts()}`, photoUrls: ['https://example.test/qa/b.jpg'], tags: [{ id: 1, name: 't1' }, { id: 2, name: 't2' }] } });
  106 |   PetApiPage.expectStatusIn(res, [200, 201]);
  107 | });
  108 | 
  109 | test('TC-API-017 @REQ-17 @P2: Wrong method not treated as add', async ({ request }) => {
  110 |   const res = await request.get('https://petstore.swagger.io/v2/pet', { headers: { api_key: API_KEY } });
  111 |   expect([200, 405]).toContain(res.status());
  112 | });
  113 | 
  114 | test('TC-API-018 @REQ-18 @P2: XML content-type handled', async ({ request }) => {
  115 |   const api = new PetApiPage(request);
  116 |   const res = await api.addPet({ apiKey: API_KEY, rawBody: '<pet><name>qa.x</name></pet>', contentType: 'application/xml', body: undefined });
  117 |   expect(res.status()).not.toBe(500);
  118 | });
  119 | 
  120 | test('TC-API-019 @REQ-19 @P1: Unique id per create', async ({ request }) => {
  121 |   const api = new PetApiPage(request);
  122 |   const body = { name: `qa.uid.${ts()}`, photoUrls: ['https://example.test/qa/uid.jpg'] };
  123 |   const r1 = await (await api.addPet({ apiKey: API_KEY, body })).json();
  124 |   const r2 = await (await api.addPet({ apiKey: API_KEY, body })).json();
> 125 |   expect(r1.id).not.toBe(r2.id);
      |                     ^ Error: expect(received).not.toBe(expected) // Object.is equality
  126 | });
  127 | 
  128 | test('TC-API-020 @REQ-20 @P1: Repeated creates distinct records', async ({ request }) => {
  129 |   const api = new PetApiPage(request);
  130 |   const body = { name: `qa.rep.${ts()}`, photoUrls: ['https://example.test/qa/r.jpg'] };
  131 |   const ids = new Set<any>();
  132 |   for (let i = 0; i < 3; i++) ids.add((await (await api.addPet({ apiKey: API_KEY, body })).json()).id);
  133 |   expect(ids.size).toBe(3);
  134 | });
  135 | 
  136 | test('TC-API-021 @REQ-21 @P2: Category nested shape validated', async ({ request }) => {
  137 |   const api = new PetApiPage(request);
  138 |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.cat2.${ts()}`, photoUrls: ['https://example.test/qa/c.jpg'], category: { id: 2, name: 'dogs' } } });
  139 |   PetApiPage.expectStatusIn(res, [200, 201]);
  140 | });
  141 | 
  142 | test('TC-API-022 @REQ-22 @P2: Tags array shape validated', async ({ request }) => {
  143 |   const api = new PetApiPage(request);
  144 |   const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.tags.${ts()}`, photoUrls: ['https://example.test/qa/t.jpg'], tags: [{ id: 9, name: 'vip' }] } });
  145 |   PetApiPage.expectStatusIn(res, [200, 201]);
  146 | });
```