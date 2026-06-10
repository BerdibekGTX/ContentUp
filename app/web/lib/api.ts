const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export class APIError extends Error {
  status: number;
  fields?: Record<string, string>;
  details?: string;

  constructor(message: string, status: number, fields?: Record<string, string>, details?: string) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.fields = fields;
    this.details = details;
  }
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
}

let refreshPromise: Promise<string> | null = null;

export async function request(endpoint: string, options: RequestInit = {}): Promise<any> {
  const isAuthRequest = endpoint.includes('/auth/refresh') || 
                        endpoint.includes('/auth/login') || 
                        endpoint.includes('/auth/signup') || 
                        endpoint.includes('/auth/google');

  // If a token refresh is currently in progress, pause non-auth requests and wait for it
  if (refreshPromise && !isAuthRequest) {
    try {
      const token = await refreshPromise;
      if (!token) {
        throw new APIError('Unauthorized', 401);
      }
      options.headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`
      };
    } catch (err) {
      throw new APIError('Unauthorized', 401);
    }
  }

  const url = `${BASE_URL}${endpoint}`;
  const headers = { ...getHeaders(), ...options.headers };
  const response = await fetch(url, { credentials: 'include', ...options, headers });

  if (response.status === 401 && !isAuthRequest) {
    // Start refresh process if not already running
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const res = await api.refresh();
          if (res && res.token) {
            localStorage.setItem('token', res.token);
            return res.token;
          } else {
            localStorage.removeItem('token');
            if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
              window.location.href = '/auth';
            }
            return '';
          }
        } catch (err) {
          localStorage.removeItem('token');
          if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
            window.location.href = '/auth';
          }
          return '';
        } finally {
          refreshPromise = null;
        }
      })();
    }

    const token = await refreshPromise;
    if (token) {
      const retryHeaders = { ...headers, 'Authorization': `Bearer ${token}` };
      return request(endpoint, { ...options, headers: retryHeaders });
    } else {
      throw new APIError('Unauthorized', 401);
    }
  }

  if (!response.ok) {
    let errorData: any = {};
    try {
      errorData = await response.json();
    } catch (e) {
      // Ignore JSON parsing error
    }
    throw new APIError(
      errorData.error || `HTTP error! status: ${response.status}`,
      response.status,
      errorData.fields,
      errorData.details
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // Auth
  async signup(data: any) {
    return request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async login(data: any) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async googleLogin(idToken: string) {
    return request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ id_token: idToken }),
    });
  },

  async refresh() {
    return request('/auth/refresh', {
      method: 'POST',
    });
  },

  async verifyEmail(email: string, code: string) {
    return request('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  },

  async forgotPassword(email: string) {
    return request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, password: string) {
    return request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    });
  },

  // Profile
  async getProfile() {
    return request('/profile');
  },

  async updateProfile(data: any) {
    return request('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async completeProfile(data: any) {
    return request('/profile/complete', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Campaigns
  async listCampaigns(filters: { platform?: string; category?: string; status?: string; query?: string } = {}) {
    const params = new URLSearchParams();
    if (filters.platform) params.append('platform', filters.platform);
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.query) params.append('query', filters.query);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return request(`/campaigns${queryString}`);
  },

  async getCampaign(id: string) {
    return request(`/campaigns/${id}`);
  },

  // Submissions
  async submitLink(data: { campaign_id: string; video_url: string }) {
    return request('/submissions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getMySubmissions() {
    return request('/submissions/my');
  },
};
export default api;
