// services/consentService.js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const COOKIE_NAME = 'user_consent';
const COOKIE_MAX_AGE_DAYS = 365;

// Debug: Log the API_BASE_URL to check if it already contains /api
console.log('Cookie Consent API_BASE_URL:', API_BASE_URL);

export const setCookie = (chosenCategories) => {
  const consentData = {
    choices: chosenCategories,
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  };

  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + COOKIE_MAX_AGE_DAYS);

  document.cookie = `${COOKIE_NAME}=${JSON.stringify(consentData)}; expires=${expiryDate.toUTCString()}; path=/; SameSite=Strict`;
};

export const getCookiesConsent = () => {
  const cookies = document.cookie.split(';');
  const consentCookie = cookies.find(cookie => 
    cookie.trim().startsWith(`${COOKIE_NAME}=`)
  );
  
  if (consentCookie) {
    try {
      const value = consentCookie.split('=')[1];
      const parsed = JSON.parse(decodeURIComponent(value));
      return parsed.choices;
    } catch (error) {
      console.error('Error parsing consent cookie:', error);
      return null;
    }
  }
  
  return null;
};

export const removeCookie = () => {
  document.cookie = `${COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

// FIXED: Handle both cases - with or without /api in base URL
export const getCsrfToken = async () => {
  try {
    // Remove trailing slash and /api if present in base URL
    const baseUrl = API_BASE_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/api/auth/csrf-token`, {
      method: 'GET',
      credentials: 'include'
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.csrfToken;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
    return null;
  }
};

// FIXED: Handle both cases - with or without /api in base URL
export const consentAPI = async (consentPayload, method = 'POST') => {
  try {
    const csrfToken = await getCsrfToken();
    
    // Remove trailing slash and /api if present in base URL
    const baseUrl = API_BASE_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/api/consent`, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken || '',
      },
      credentials: 'include',
      body: JSON.stringify(consentPayload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Consent API error:', error);
    throw error;
  }
};