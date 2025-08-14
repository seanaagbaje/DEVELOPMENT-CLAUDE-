// Frontend/src/config/api.js
const getApiUrl = () => {
  // Check if we're in development
  if (process.env.NODE_ENV === 'development') {
    return process.env.REACT_APP_API_URL || 'http://localhost:5050';
  }
  
  // Production - use the environment variable set by Render
  return process.env.REACT_APP_API_URL || 'https://tradeit-api.onrender.com';
};

export const API_BASE_URL = getApiUrl();

export const API_ENDPOINTS = {
  SUBMIT_FORM: `${API_BASE_URL}/submit_form`,
  HEALTH: `${API_BASE_URL}/health`,
  DOWNLOAD_PDF: `${API_BASE_URL}/download_pdf`,
};

// Enhanced API request function
export const apiRequest = async (endpoint, options = {}) => {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  try {
    const response = await fetch(endpoint, {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    } else {
      return await response.text();
    }
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};