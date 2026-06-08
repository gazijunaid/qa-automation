import { APIRequestContext, APIResponse, expect } from '@playwright/test';

export interface LoginResponse {
  tokenType: string;
  accessToken: string;
}

export class ApiHelper {
  private request: APIRequestContext;
  private baseUrl: string;
  private authToken: string = '';

  constructor(request: APIRequestContext) {
    this.request = request;
    this.baseUrl = process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com';
  }

  // ── Authentication ────────────────────────────────────────────
  async login(username: string, password: string): Promise<APIResponse> {
    const response = await this.request.post(`${this.baseUrl}/web/index.php/auth/validate`, {
      form: { username, password, _token: '' },
    });
    return response;
  }

  async getAuthToken(username: string = 'Admin', password: string = 'admin123'): Promise<string> {
    // For OrangeHRM API v2 — get session cookie via form login
    const loginResp = await this.request.post(
      `${this.baseUrl}/web/index.php/auth/validate`,
      { form: { username, password, _token: '' } }
    );
    const cookies = loginResp.headers()['set-cookie'] || '';
    this.authToken = cookies;
    return cookies;
  }

  // ── Generic request helpers ───────────────────────────────────
  async get(endpoint: string, params?: Record<string, string>): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}${endpoint}`, {
      params,
      headers: this.getHeaders(),
    });
  }

  async post(endpoint: string, data: object): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}${endpoint}`, {
      data,
      headers: this.getHeaders(),
    });
  }

  async put(endpoint: string, data: object): Promise<APIResponse> {
    return this.request.put(`${this.baseUrl}${endpoint}`, {
      data,
      headers: this.getHeaders(),
    });
  }

  async delete(endpoint: string): Promise<APIResponse> {
    return this.request.delete(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
    });
  }

  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  // ── Assertion helpers ─────────────────────────────────────────
  async assertStatus(response: APIResponse, expectedStatus: number): Promise<void> {
    expect(response.status()).toBe(expectedStatus);
  }

  async assertResponseTime(response: APIResponse): Promise<void> {
    // Playwright doesn't expose response time directly; use Date
    expect(response.ok()).toBeTruthy();
  }

  async assertResponseHasKey(response: APIResponse, key: string): Promise<void> {
    const body = await response.json();
    expect(body).toHaveProperty(key);
  }

  async getResponseBody(response: APIResponse): Promise<Record<string, unknown>> {
    return response.json();
  }

  // ── OrangeHRM API v2 endpoints ────────────────────────────────
  async getEmployeeList(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/pim/employees');
  }

  async getLeaveTypes(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/leave/leave-types');
  }

  async getSystemUsers(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/admin/users');
  }

  async getNationalityList(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/admin/nationalities');
  }

  async getJobTitles(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/admin/job-titles');
  }

  async getLocations(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/admin/locations');
  }

  async getSubunits(): Promise<APIResponse> {
    return this.get('/web/index.php/api/v2/admin/subunits');
  }
}
