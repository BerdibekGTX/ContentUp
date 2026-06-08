const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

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

export async function request(endpoint: string, options: RequestInit = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { ...getHeaders(), ...options.headers };
  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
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
