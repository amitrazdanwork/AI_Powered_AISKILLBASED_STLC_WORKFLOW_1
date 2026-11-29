# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: addPet.spec.ts >> TC-API-004 @REQ-04 @P0: Missing required photoUrls returns 405
- Location: 1214567\Test_Design\automation\tests\addPet.spec.ts:26:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 405
Received: 200
```

# Test source

```ts
  1  | import { APIRequestContext, APIResponse, expect } from '@playwright/test';
  2  | 
  3  | export interface Pet {
  4  |   id?: number;
  5  |   name: string;
  6  |   photoUrls: string[];
  7  |   status?: 'available' | 'pending' | 'sold';
  8  |   category?: { id: number; name: string };
  9  |   tags?: Array<{ id: number; name: string }>;
  10 | }
  11 | 
  12 | export interface AddPetOptions {
  13 |   body: any;
  14 |   apiKey?: string | null;      // null => omit header
  15 |   rawBody?: string;            // for malformed JSON
  16 |   contentType?: string;
  17 | }
  18 | 
  19 | export class PetApiPage {
  20 |   constructor(private request: APIRequestContext, private baseUrl = 'https://petstore.swagger.io/v2') {}
  21 | 
  22 |   async addPet(options: AddPetOptions): Promise<APIResponse> {
  23 |     const { body, apiKey = 'AMIT_APIKEY101', rawBody, contentType = 'application/json' } = options;
  24 |     const headers: Record<string, string> = { 'Content-Type': contentType, 'Accept': 'application/json' };
  25 |     if (apiKey !== null) headers['api_key'] = apiKey;
  26 |     if (rawBody !== undefined) {
  27 |       return this.request.post(`${this.baseUrl}/pet`, { headers, data: rawBody });
  28 |     }
  29 |     return this.request.post(`${this.baseUrl}/pet`, { headers, data: body });
  30 |   }
  31 | 
  32 |   async getPet(petId: number, apiKey = 'AMIT_APIKEY101'): Promise<APIResponse> {
  33 |     return this.request.get(`${this.baseUrl}/pet/${petId}`, { headers: { api_key: apiKey, Accept: 'application/json' } });
  34 |   }
  35 | 
  36 |   static expectStatus(response: APIResponse, expected: number): void {
> 37 |     expect(response.status()).toBe(expected);
     |                               ^ Error: expect(received).toBe(expected) // Object.is equality
  38 |   }
  39 | 
  40 |   static expectStatusIn(response: APIResponse, allowed: number[]): void {
  41 |     expect(allowed).toContain(response.status());
  42 |   }
  43 | 
  44 |   static expectContentType(response: APIResponse, type: string): void {
  45 |     expect(response.headers()['content-type'] || '').toContain(type);
  46 |   }
  47 | 
  48 |   static async expectJson(response: APIResponse): Promise<any> {
  49 |     return response.json();
  50 |   }
  51 | }
```