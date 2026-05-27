const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3002/api/v2";

/**
 * Custom error class for API response errors
 */
class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Generic fetch wrapper for API calls
 */
async function request(endpoint, options = {}) {
  const { method = "GET", body, headers = {}, ...customOptions } = options;

  const url = `${apiBase}${endpoint}`;
  
  const config = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...customOptions,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Handle global errors here (e.g., redirect to login on 401)
      if (response.status === 401) {
        console.warn("Unauthorized! Redirecting or clearing state...");
      }
      
      const message = data.message || response.statusText || "An error occurred";
      throw new ApiError(message, response.status, data);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    // Network or other errors
    throw new ApiError(error.message || "Network Error", 0);
  }
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: "POST", body }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: "PUT", body }),
  patch: (endpoint, body, options) => request(endpoint, { ...options, method: "PATCH", body }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: "DELETE" }),
};

export default api;
