import { test, expect } from '@playwright/test';
import { PetApiPage } from '../pages/PetApiPage';

const API_KEY = process.env.API_KEY || 'AMIT_APIKEY101';
const ts = () => Date.now().toString(36);

test('TC-API-001 @REQ-01 @P0: Add pet with required fields', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.dog.${ts()}`, photoUrls: ['https://example.test/qa/dog1.jpg'] } });
  PetApiPage.expectStatusIn(res, [200, 201]);
  PetApiPage.expectContentType(res, 'application/json');
});

test('TC-API-002 @REQ-02 @P0: Add pet with all optional fields', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.cat.full.${ts()}`, photoUrls: ['https://example.test/qa/cat1.jpg'], category: { id: 1214567, name: 'cats' }, tags: [{ id: 1, name: 'qa' }], status: 'available' } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});

test('TC-API-003 @REQ-03 @P0: Missing required name returns 405', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { photoUrls: ['https://example.test/qa/x.jpg'] } });
  PetApiPage.expectStatus(res, 405);
});

test('TC-API-004 @REQ-04 @P0: Missing required photoUrls returns 405', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.nophoto.${ts()}` } });
  PetApiPage.expectStatus(res, 405);
});

test('TC-API-005 @REQ-05 @P0: Malformed JSON returns 405', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, rawBody: '{"name": broken', body: undefined });
  PetApiPage.expectStatus(res, 405);
});

test('TC-API-006 @REQ-06 @P1: Response Content-Type is JSON', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.ct.${ts()}`, photoUrls: ['https://example.test/qa/ct.jpg'] } });
  PetApiPage.expectContentType(res, 'application/json');
});

test('TC-API-007 @REQ-07 @P1: Response echoes created pet fields', async ({ request }) => {
  const api = new PetApiPage(request);
  const name = `qa.echo.${ts()}`;
  const res = await api.addPet({ apiKey: API_KEY, body: { name, photoUrls: ['https://example.test/qa/echo.jpg'] } });
  const body = await res.json();
  expect(body.name).toBe(name);
});

test('TC-API-008 @REQ-08 @P1: Auto-generates id when omitted', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.id.${ts()}`, photoUrls: ['https://example.test/qa/id.jpg'] } });
  const body = await res.json();
  expect(body.id).toBeTruthy();
});

test('TC-API-009 @REQ-09 @P1: Accepts status enum values', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.pend.${ts()}`, photoUrls: ['https://example.test/qa/p.jpg'], status: 'pending' } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});

test('TC-API-010 @REQ-10 @P1: Empty photoUrls rejected', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.empty.${ts()}`, photoUrls: [] } });
  PetApiPage.expectStatus(res, 405);
});

test('TC-API-011 @REQ-11 @P0: Valid api_key accepted', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.auth.${ts()}`, photoUrls: ['https://example.test/qa/a.jpg'] } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});

test('TC-API-012 @REQ-12 @P0: Missing api_key rejected', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: null, body: { name: `qa.noauth.${ts()}`, photoUrls: ['https://example.test/qa/na.jpg'] } });
  PetApiPage.expectStatus(res, 401);
});

test('TC-API-013 @REQ-13 @P1: Invalid api_key rejected', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: 'invalid-key', body: { name: `qa.badauth.${ts()}`, photoUrls: ['https://example.test/qa/ba.jpg'] } });
  PetApiPage.expectStatus(res, 403);
});

test('TC-API-014 @REQ-14 @P2: Special chars/unicode in name', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.名前.${ts()}`, photoUrls: ['https://example.test/qa/u.jpg'] } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});

test('TC-API-015 @REQ-15 @P1: Created pet retrievable via GET', async ({ request }) => {
  const api = new PetApiPage(request);
  const create = await api.addPet({ apiKey: API_KEY, body: { name: `qa.get.${ts()}`, photoUrls: ['https://example.test/qa/g.jpg'] } });
  const created = await create.json();
  const get = await api.getPet(created.id, API_KEY);
  PetApiPage.expectStatus(get, 200);
});

test('TC-API-016 @REQ-16 @P2: Large payload handled', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.big.${ts()}`, photoUrls: ['https://example.test/qa/b.jpg'], tags: [{ id: 1, name: 't1' }, { id: 2, name: 't2' }] } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});

test('TC-API-017 @REQ-17 @P2: Wrong method not treated as add', async ({ request }) => {
  const res = await request.get('https://petstore.swagger.io/v2/pet', { headers: { api_key: API_KEY } });
  expect([200, 405]).toContain(res.status());
});

test('TC-API-018 @REQ-18 @P2: XML content-type handled', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, rawBody: '<pet><name>qa.x</name></pet>', contentType: 'application/xml', body: undefined });
  expect(res.status()).not.toBe(500);
});

test('TC-API-019 @REQ-19 @P1: Unique id per create', async ({ request }) => {
  const api = new PetApiPage(request);
  const body = { name: `qa.uid.${ts()}`, photoUrls: ['https://example.test/qa/uid.jpg'] };
  const r1 = await (await api.addPet({ apiKey: API_KEY, body })).json();
  const r2 = await (await api.addPet({ apiKey: API_KEY, body })).json();
  expect(r1.id).not.toBe(r2.id);
});

test('TC-API-020 @REQ-20 @P1: Repeated creates distinct records', async ({ request }) => {
  const api = new PetApiPage(request);
  const body = { name: `qa.rep.${ts()}`, photoUrls: ['https://example.test/qa/r.jpg'] };
  const ids = new Set<any>();
  for (let i = 0; i < 3; i++) ids.add((await (await api.addPet({ apiKey: API_KEY, body })).json()).id);
  expect(ids.size).toBe(3);
});

test('TC-API-021 @REQ-21 @P2: Category nested shape validated', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.cat2.${ts()}`, photoUrls: ['https://example.test/qa/c.jpg'], category: { id: 2, name: 'dogs' } } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});

test('TC-API-022 @REQ-22 @P2: Tags array shape validated', async ({ request }) => {
  const api = new PetApiPage(request);
  const res = await api.addPet({ apiKey: API_KEY, body: { name: `qa.tags.${ts()}`, photoUrls: ['https://example.test/qa/t.jpg'], tags: [{ id: 9, name: 'vip' }] } });
  PetApiPage.expectStatusIn(res, [200, 201]);
});