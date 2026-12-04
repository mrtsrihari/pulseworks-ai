import axios from 'axios';

// Shared HTTP client. withCredentials sends the HTTP-only auth cookie.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
});

/** Normalise any axios error into a readable message */
export function errorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}

// Let the auth context react to expired sessions anywhere in the app
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.includes('/auth/') && onUnauthorized) onUnauthorized();
    return Promise.reject(err);
  }
);

export default api;
