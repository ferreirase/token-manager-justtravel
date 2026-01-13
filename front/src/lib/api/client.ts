import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { ApiError } from '../types';

const getBaseUrl = (): string => {
  try {
    // Try to access Vite environment variable
    if (import.meta.env?.VITE_API_URL) {
      return import.meta.env.VITE_API_URL;
    }
  } catch (error) {
    // import.meta may throw in environments that don't support it
  }

  try {
    // Fallback to process.env for Node.js environments (e.g., testing)
    // Note: dotenv should be configured in the test setup or script entry point
    if (typeof process !== 'undefined' && process.env?.VITE_API_URL) {
      return process.env.VITE_API_URL;
    }
  } catch (error) {
    // Ignore errors
  }

  return 'http://localhost:3000';
};

const API_BASE_URL = getBaseUrl();

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiError>) => {
    const status = error.response?.status;
    const data = error.response?.data;

    let message = 'An unexpected error occurred';

    switch (status) {
      case 400:
        message = data?.message || 'Invalid request. Please check your input.';
        break;
      case 404:
        message = data?.message || 'Resource not found.';
        break;
      case 409:
        message = data?.message || 'Conflict: The resource is already in use.';
        break;
      case 500:
        message = 'Server error. Please try again later.';
        break;
      default:
        if (error.message === 'Network Error') {
          message = 'Unable to connect to the server. Please check your connection.';
        }
    }

    return Promise.reject({
      statusCode: status || 0,
      message,
      error: data?.error,
    } as ApiError);
  }
);

export default apiClient;
