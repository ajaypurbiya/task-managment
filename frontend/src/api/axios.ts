import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// API instance for calls that don't require authentication
export const axiosPublic = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Required to send the httpOnly refresh token cookie
});

// API instance for calls that require authentication
export const axiosPrivate = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

/**
 * Interceptor to add the access token to the request header.
 * This is attached dynamically in the AuthProvider to avoid circular dependencies.
 */

/**
 * Interceptor to handle token refresh on 401 errors.
 * @param prevRequest - The original request that failed.
 * @returns A new promise with the retried request.
 */
export const setupResponseInterceptor = (
  getAccessToken: () => string | null,
  setAccessToken: (token: string) => void,
  logout: () => void
) => {
  axiosPrivate.interceptors.response.use(
    (response) => response,
    async (error) => {
      const prevRequest = error?.config;
      if (error?.response?.status === 401 && !prevRequest?.sent) {
        prevRequest.sent = true;
        try {
          const { data } = await axiosPublic.post('/auth/refresh');
          setAccessToken(data.accessToken);
          prevRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
          return axiosPrivate(prevRequest);
        } catch (refreshError) {
          logout(); // Refresh failed, log the user out
          return Promise.reject(refreshError);
        }
      }
      return Promise.reject(error);
    }
  );
};