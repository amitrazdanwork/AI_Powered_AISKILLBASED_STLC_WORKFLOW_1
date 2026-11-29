import { APIRequestContext, APIResponse, expect } from '@playwright/test';

export interface Pet {
  id?: number;
  name: string;
  photoUrls: string[];
  status?: 'available' | 'pending' | 'sold';
  category?: { id: number; name: string };
  tags?: Array<{ id: number; name: string }>;
}

export interface AddPetOptions {
  body: any;
  apiKey?: string | null;      // null => omit header
  rawBody?: string;            // for malformed JSON
  contentType?: string;
}

export class PetApiPage {
  constructor(private request: APIRequestContext, private baseUrl = 'https://petstore.swagger.io/v2') {}

  async addPet(options: AddPetOptions): Promise<APIResponse> {
    const { body, apiKey = 'AMIT_APIKEY101', rawBody, contentType = 'application/json' } = options;
    const headers: Record<string, string> = { 'Content-Type': contentType, 'Accept': 'application/json' };
    if (apiKey !== null) headers['api_key'] = apiKey;
    if (rawBody !== undefined) {
      return this.request.post(`${this.baseUrl}/pet`, { headers, data: rawBody });
    }
    return this.request.post(`${this.baseUrl}/pet`, { headers, data: body });
  }

  async getPet(petId: number, apiKey = 'AMIT_APIKEY101'): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/pet/${petId}`, { headers: { api_key: apiKey, Accept: 'application/json' } });
  }

  static expectStatus(response: APIResponse, expected: number): void {
    expect(response.status()).toBe(expected);
  }

  static expectStatusIn(response: APIResponse, allowed: number[]): void {
    expect(allowed).toContain(response.status());
  }

  static expectContentType(response: APIResponse, type: string): void {
    expect(response.headers()['content-type'] || '').toContain(type);
  }

  static async expectJson(response: APIResponse): Promise<any> {
    return response.json();
  }
}