// src/services/api.js
// IMPORTANT: Set VITE_API_BASE_URL without /api at the end
// Example: VITE_API_BASE_URL=https://applicationportal-nzga.onrender.com

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Debug log to check the base URL
console.log('API Base URL:', API_BASE_URL);

// Helper to ensure we don't have double /api/
const getApiUrl = (endpoint) => {
  // Remove any trailing slashes from base URL
  const base = API_BASE_URL.replace(/\/$/, '');
  
  // Remove /api from the end of base URL if it exists
  const cleanBase = base.replace(/\/api$/, '');
  
  // Ensure endpoint starts with /api if not already
  const cleanEndpoint = endpoint.startsWith('/api') ? endpoint : `/api${endpoint}`;
  
  return `${cleanBase}${cleanEndpoint}`;
};

// Enhanced utility function for making authenticated requests with cookie support
const authenticatedFileRequest = async (url, method, formData, token) => {
  const headers = {
    // DO NOT set Content-Type; the browser will set it automatically with the correct boundary
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  const config = {
    method,
    headers,
    body: formData, // Send the FormData object directly
    credentials: 'include', // IMPORTANT: Include cookies in requests
  };
  try {
    const response = await fetch(url, config);
    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(responseData.error || "File upload failed");
    }
    return responseData;
  } catch (error) {
    console.error(`API File Error (${method} ${url}):`, error);
    throw error;
  }
};

const authenticatedRequest = async (url, method, data = null, token = null) => {
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  const config = {
    method,
    headers,
    credentials: 'include', // IMPORTANT: Include cookies in requests
    ...(data && { body: JSON.stringify(data) }),
  };
  try {
    const response = await fetch(url, config);
    const responseData = await response.json();
    if (!response.ok) {
      const error = new Error(
        responseData.error || responseData.message || "API request failed"
      );
      error.status = response.status;
      error.raw = responseData;
      throw error;
    }
    return responseData;
  } catch (error) {
    console.error(`API Error (${method} ${url}):`, error);
    throw error;
  }
};

// ===========================
// AUTHENTICATION API CALLS
// ===========================

export const login = async (credentials) => {
  return authenticatedRequest(
    getApiUrl('/auth/login'),
    "POST",
    credentials
  );
};

export const register = async (userData) => {
  return authenticatedRequest(
    getApiUrl('/auth/register'),
    "POST",
    userData
  );
};

export const refreshToken = async () => {
  return authenticatedRequest(
    getApiUrl('/auth/refresh'),
    "POST",
    null,
    null // No token needed, uses refresh cookie
  );
};

export const logout = async (token) => {
  return authenticatedRequest(
    getApiUrl('/auth/logout'),
    "POST",
    null,
    token
  );
};

export const forgotPassword = async (emailData) => {
  return authenticatedRequest(
    getApiUrl('/users/forgot-password'),
    "POST",
    emailData
  );
};

export const resetPassword = async (token, passwordData) => {
  return authenticatedRequest(
    getApiUrl(`/users/reset-password/${token}`),
    "PUT",
    passwordData
  );
};

// ===========================
// USER API CALLS
// ===========================

export const getUserProfile = async (token) => {
  return authenticatedRequest(
    getApiUrl('/users/profile'),
    "GET",
    null,
    token
  );
};

export const updateUserProfile = async (userData, token) => {
  return authenticatedRequest(
    getApiUrl('/users/profile'),
    "PUT",
    userData,
    token
  );
};

export const updateUserFormData = async (formData, token) => {
  return authenticatedRequest(
    getApiUrl('/users/form-data'),
    "PUT",
    formData,
    token
  );
};

export const getNotificationSettings = async (token) => {
  return authenticatedRequest(
    getApiUrl('/users/notifications'),
    "GET",
    null,
    token
  );
};

export const updateNotificationSettings = async (settings, token) => {
  return authenticatedRequest(
    getApiUrl('/users/notifications'),
    "PUT",
    settings,
    token
  );
};

export const getDashboardSummary = async (token) => {
  return authenticatedRequest(
    getApiUrl('/users/dashboard-summary'),
    "GET",
    null,
    token
  );
};

export const uploadProfilePhoto = (file, token) => {
  const formData = new FormData();
  formData.append("photo", file);
  return authenticatedFileRequest(
    getApiUrl('/users/profile/photo'),
    "PUT",
    formData,
    token
  );
};

// ===========================
// APPLICATION API CALLS
// ===========================

export const createApplicationIfNeeded = async (userId, token) => {
  return authenticatedRequest(
    getApiUrl(`/applications/ensure/${userId}`),
    "POST",
    null,
    token
  );
};

export const submitApplication = async (token) => {
  return authenticatedRequest(
    getApiUrl('/applications/submit'),
    "POST",
    null,
    token
  );
};

export const getDynamicFormStructure = async (token) => {
  return authenticatedRequest(
    getApiUrl('/applications/form-structure'),
    "GET",
    null,
    token
  );
};

export const saveDynamicFormData = async (userId, formData, token) => {
  return authenticatedRequest(
    getApiUrl(`/applications/dynamic-data/${userId}`),
    "POST",
    { formData },
    token
  );
};

export const getDynamicFormData = async (userId, token) => {
  return authenticatedRequest(
    getApiUrl(`/applications/dynamic-data/${userId}`),
    "GET",
    null,
    token
  );
};

// ===========================
// UPLOAD FUNCTIONS
// ===========================

export const uploadApplicationVideo = async (videoFile, questionId, applicationId, token) => {
  const formData = new FormData();
  formData.append("video", videoFile);
  formData.append("questionId", questionId);
  formData.append("applicationId", applicationId);
  return authenticatedFileRequest(
    getApiUrl('/applications/upload-video'),
    "POST",
    formData,
    token
  );
};

export const uploadApplicationImage = async (imageFile, questionId, applicationId, token) => {
  const formData = new FormData();
  formData.append("image", imageFile);
  formData.append("questionId", questionId);
  formData.append("applicationId", applicationId);
  return authenticatedFileRequest(
    getApiUrl('/applications/upload-image'),
    "POST",
    formData,
    token
  );
};

export const uploadApplicationProfilePhoto = async (file, applicationId, token) => {
  const formData = new FormData();
  formData.append("photo", file);
  formData.append("applicationId", applicationId);
  return authenticatedFileRequest(
    getApiUrl('/applications/upload-profile-photo'),
    "POST",
    formData,
    token
  );
};

export const uploadApplicationFile = async (file, questionId, applicationId, token) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("questionId", questionId);
  formData.append("applicationId", applicationId);
  return authenticatedFileRequest(
    getApiUrl('/applications/upload-file'),
    "POST",
    formData,
    token
  );
};

export const deleteApplicationFile = async (questionId, applicationId, token) => {
  return authenticatedRequest(
    getApiUrl('/applications/delete-file'),
    "DELETE",
    { questionId, applicationId },
    token
  );
};

// ===========================
// ADMIN API CALLS
// ===========================

export const getAllApplications = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString 
    ? `/admin/applications?${queryString}`
    : '/admin/applications';
  
  return authenticatedRequest(getApiUrl(endpoint), "GET", null, token);
};

export const getApplicationById = async (applicationId, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/applications/${applicationId}`),
    "GET",
    null,
    token
  );
};

export const updateApplicationStatus = async (applicationId, status, adminNotes, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/applications/${applicationId}/status`),
    "PATCH",
    { status, adminNotes },
    token
  );
};

export const deleteApplication = async (applicationId, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/applications/${applicationId}`),
    "DELETE",
    null,
    token
  );
};

export const getApplicationStats = async (token) => {
  return authenticatedRequest(
    getApiUrl('/admin/applications/stats/overview'),
    "GET",
    null,
    token
  );
};

export const getAllUsers = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString 
    ? `/admin/users?${queryString}`
    : '/admin/users';
  
  return authenticatedRequest(getApiUrl(endpoint), "GET", null, token);
};

export const getUserById = async (userId, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/users/${userId}`),
    "GET",
    null,
    token
  );
};

export const updateUser = async (userId, userData, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/users/${userId}`),
    "PUT",
    userData,
    token
  );
};

export const deleteUser = async (userId, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/users/${userId}`),
    "DELETE",
    null,
    token
  );
};

// ===========================
// COOKIE CONSENT API CALLS
// ===========================

export const getCsrfToken = async () => {
  return authenticatedRequest(
    getApiUrl('/auth/csrf-token'),
    "GET",
    null,
    null
  );
};

export const createConsent = async (consentData) => {
  const { csrfToken } = await getCsrfToken();
  
  return fetch(getApiUrl('/consent'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    credentials: 'include',
    body: JSON.stringify(consentData)
  }).then(async response => {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create consent');
    }
    return data;
  });
};

export const getConsent = async () => {
  return authenticatedRequest(
    getApiUrl('/consent'),
    "GET",
    null,
    null
  );
};

export const updateConsent = async (consentData) => {
  const { csrfToken } = await getCsrfToken();
  
  return fetch(getApiUrl('/consent'), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    credentials: 'include',
    body: JSON.stringify(consentData)
  }).then(async response => {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update consent');
    }
    return data;
  });
};

export const deleteConsent = async () => {
  return authenticatedRequest(
    getApiUrl('/consent'),
    "DELETE",
    null,
    null
  );
};

// ===========================
// BACKWARD COMPATIBILITY
// ===========================

export const saveApplicationSection = async (userId, sectionName, sectionData, token) => {
  return authenticatedRequest(
    getApiUrl(`/applications/section/${userId}`),
    "POST",
    { sectionName, sectionData },
    token
  );
};

export const getApplication = async (userId, token) => {
  return authenticatedRequest(
    getApiUrl(`/applications/user/${userId}`),
    "GET",
    null,
    token
  );
};

export const markApplicationCompleted = async (userId, status = "In Review", token) => {
  return authenticatedRequest(
    getApiUrl(`/users/${userId}/complete-application`),
    "POST",
    { status },
    token
  );
};

// ===========================
// FORM BUILDER API (Admin)
// ===========================

export const getFormStructure = async (token) => {
  return authenticatedRequest(
    getApiUrl('/admin/form-structure'),
    "GET",
    null,
    token
  );
};

export const createFormStep = async (stepData, token) => {
  return authenticatedRequest(
    getApiUrl('/admin/form-steps'),
    "POST",
    stepData,
    token
  );
};

export const updateFormStep = async (stepId, stepData, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/form-steps/${stepId}`),
    "PUT",
    stepData,
    token
  );
};

export const deleteFormStep = async (stepId, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/form-steps/${stepId}`),
    "DELETE",
    null,
    token
  );
};

export const createFormQuestion = async (questionData, token) => {
  return authenticatedRequest(
    getApiUrl('/admin/form-questions'),
    "POST",
    questionData,
    token
  );
};

export const updateFormQuestion = async (questionId, questionData, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/form-questions/${questionId}`),
    "PUT",
    questionData,
    token
  );
};

export const deleteFormQuestion = async (questionId, token) => {
  return authenticatedRequest(
    getApiUrl(`/admin/form-questions/${questionId}`),
    "DELETE",
    null,
    token
  );
};

// ===========================
// ADMIN AUTH & DASHBOARD
// ===========================

export const loginAdmin = async (credentials) => {
  return authenticatedRequest(
    getApiUrl('/admin/auth/login'),
    "POST",
    credentials
  );
};

export const getAdminStats = async (token) => {
  return authenticatedRequest(
    getApiUrl('/admin/stats'),
    "GET",
    null,
    token
  );
};

export const getRecentApplications = async (token, limit = 5) => {
  return authenticatedRequest(
    getApiUrl(`/admin/applications/recent?limit=${limit}`),
    "GET",
    null,
    token
  );
};

export const getDashboardAnalytics = async (token, period = "30") => {
  return authenticatedRequest(
    getApiUrl(`/admin/analytics?period=${period}`),
    "GET",
    null,
    token
  );
};