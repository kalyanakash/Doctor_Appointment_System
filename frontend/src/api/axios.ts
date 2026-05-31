import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(originalRequest);
        } catch {
          localStorage.clear();
          window.location.replace('/login');
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data;

    // Spring Boot returns message in different fields
    const message = data?.message || data?.error || data?.detail;

    if (message) return message;

    if (!error.response) {
      return 'Cannot connect to server. Make sure the backend is running on port 8080.';
    }

    switch (status) {
      case 400: return data?.message || 'Invalid request. Please check your input.';
      case 401: return 'Invalid credentials. Please try again.';
      case 403: return "You don't have permission to access this resource.";
      case 404: return 'Resource not found. Please try again.';
      case 409: return 'This slot was just booked by someone else. Please choose another.';
      case 429: return 'Too many requests. Please wait a moment.';
      case 500: return 'Something went wrong on the server. Please try again later.';
      default: return `An unexpected error occurred (${status}).`;
    }
  }
  return 'An unexpected error occurred.';
}
