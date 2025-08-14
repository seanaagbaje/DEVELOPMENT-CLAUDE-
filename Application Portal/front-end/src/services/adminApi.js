const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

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

export const registerAdmin = async (data) => {
  const response = await fetch(getApiUrl('/admin/auth/register'), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok)
    throw new Error((await response.json()).error || "Registration failed");
  return response.json();
};

export const loginAdmin = async (credentials) => {
  const response = await fetch(getApiUrl('/admin/auth/login'), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Login failed");
  }

  return await response.json();
};

export const forgotPasswordAdmin = async (email) => {
  const response = await fetch(getApiUrl('/admin/auth/forgot-password'), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Request failed");
  }

  return response.json();
};

export const resetPasswordAdmin = async (token, password) => {
  const response = await fetch(getApiUrl(`/admin/auth/reset-password/${token}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Password reset failed");
  }

  return response.json();
};

// Admin Dashboard Stats
export const getAdminStats = async (token) => {
  const response = await fetch(getApiUrl('/admin/stats'), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch admin stats");
  }

  return response.json();
};

export const getRecentApplications = async (token, limit = 5) => {
  const response = await fetch(getApiUrl(`/admin/applications/recent?limit=${limit}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch recent applications");
  }

  return response.json();
};

export const getDashboardAnalytics = async (token, period = "30") => {
  const response = await fetch(getApiUrl(`/admin/analytics?period=${period}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard analytics");
  }

  return response.json();
};

// Users Management
export const getAllUsers = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(getApiUrl(`/admin/users?${queryString}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  const data = await response.json();
  return data.users;
};

export const getUserById = async (userId, token) => {
  const response = await fetch(getApiUrl(`/admin/users/${userId}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch user");
  }

  const data = await response.json();
  return data.user;
};

export const updateUser = async (userId, userData, token) => {
  const response = await fetch(getApiUrl(`/admin/users/${userId}`), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    throw new Error("Failed to update user");
  }

  const data = await response.json();
  return data.user;
};

export const deleteUser = async (userId, token) => {
  const response = await fetch(getApiUrl(`/admin/users/${userId}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete user");
  }

  return response.json();
};

export const updateUserStatus = async (userId, status, token) => {
  const response = await fetch(getApiUrl(`/admin/users/${userId}/status`), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error("Failed to update user status");
  }

  const data = await response.json();
  return data.user;
};

// Applications Management
export const getAllApplications = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(getApiUrl(`/admin/applications?${queryString}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch applications");
  }

  const data = await response.json();
  return data.applications;
};

export const downloadApplicationsCSV = async (token) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/admin/applications/export/csv`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the filename from Content-Disposition or use default
    const contentDisposition = response.headers.get('Content-Disposition');
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/['"]/g, '')
      : 'applications.csv';

    // Create download link and trigger click
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    
    // Cleanup
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 100);

    return true; // Just to indicate success
  } catch (error) {
    console.error('Download CSV error:', error);
    throw error;
  }
};






export const getApplicationById = async (applicationId, token) => {
  const response = await fetch(getApiUrl(`/admin/applications/${applicationId}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch application");
  }

  return response.json();
};

export const updateApplicationStatus = async (
  applicationId,
  status,
  token,
  adminNotes = ""
) => {
  const response = await fetch(getApiUrl(`/admin/applications/${applicationId}/status`), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status, adminNotes }),
  });

  if (!response.ok) {
    throw new Error("Failed to update application status");
  }

  return response.json();
};

// Add this delete function
export const deleteApplication = async (applicationId, token) => {
  const response = await fetch(getApiUrl(`/admin/applications/${applicationId}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete application");
  }

  return response.json();
};

// Admin Management
export const getAllAdmins = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(getApiUrl(`/admin/admins?${queryString}`), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch admins");
  }

  const data = await response.json();
  return data.admins;
};

export const getAllSupports = async (token, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(`${API_BASE_URL}/admin/supports?${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch admins");
  }

  const data = await response.json();
  return data.admins;
};

export const createAdmin = async (adminData, token) => {
  const response = await fetch(getApiUrl('/admin/admins'), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(adminData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Admin creation failed");
  }

  return await response.json();
};


export const createSupportAdmin = async (adminData, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/support`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(adminData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Admin creation failed");
  }

  return await response.json();
};

export const updateAdmin = async (adminId, adminData, token) => {
  const response = await fetch(getApiUrl(`/admin/admins/${adminId}`), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(adminData),
  });

  if (!response.ok) {
    throw new Error("Failed to update admin");
  }

  const data = await response.json();
  return data.admin;
};

export const deleteAdmin = async (adminId, token) => {
  const response = await fetch(getApiUrl(`/admin/admins/${adminId}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete admin");
  }

  return response.json();
};



export const updateSupportAdmin = async (adminId, adminData, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/support/${adminId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(adminData),
  });

  if (!response.ok) {
    throw new Error("Failed to update admin");
  }

  const data = await response.json();
  return data.admin;
};
export const deleteSupport = async (supportId, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/support/${supportId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete admin");
  }

  return response.json();
};

export const updateAdminRole = async (adminId, role, token) => {
  const response = await fetch(getApiUrl(`/admin/admins/${adminId}/role`), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ role }),
  });

  if (!response.ok) {
    throw new Error("Failed to update admin role");
  }

  const data = await response.json();
  return data.admin;
};

// Admin Settings

export const getAdminProfile = async (token) => {
  const response = await fetch(getApiUrl('/admin/profile'), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to fetch profile");
  }

  return response.json();
};

export const updateAdminProfile = async (profileData, token) => {
  const response = await fetch(getApiUrl('/admin/profile'), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profileData),
  });

  if (!response.ok) {
    throw new Error("Failed to update profile");
  }

  const data = await response.json();
  return data.admin;
};

export const uploadAdminProfilePhoto = async (file, token) => {
  const formData = new FormData();
  // The key 'profilePhoto' MUST match the name in the upload middleware
  // In uploadMiddleware.js: export const uploadProfilePhotoMiddleware = uploadImage.single("profilePhoto");
  formData.append("profilePhoto", file);

  const response = await fetch(getApiUrl('/admin/profile/photo'), {
    method: "PUT",
    headers: {
      // DO NOT set 'Content-Type'. The browser handles it for FormData.
      // Make sure the Authorization header is correctly formatted.
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    // Throw the specific error message from the backend
    throw new Error(errorData.message || "Photo upload failed");
  }

  return response.json();
};

export const changeAdminPassword = async (passwordData, token) => {
  const response = await fetch(getApiUrl('/admin/change-password'), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(passwordData),
  });

  if (!response.ok) {
    throw new Error("Failed to change password");
  }

  return response.json();
};

export const updateAdminSettings = async (settings, token) => {
  const response = await fetch(getApiUrl('/admin/settings'), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(settings),
  });

  if (!response.ok) {
    throw new Error("Failed to update settings");
  }

  return response.json();
};

// Form Builder API functions
export const getFormStructure = async (token) => {
  const response = await fetch(getApiUrl('/admin/form-structure'), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch form structure");
  }

  const data = await response.json();
  return data.steps;
};

// Get dynamic form structure (public endpoint)
export const getDynamicFormStructure = async (token) => {
  const response = await fetch(getApiUrl('/applications/form-structure'), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch form structure");
  }

  return response.json();
};

export const createFormStep = async (stepData, token) => {
  const response = await fetch(getApiUrl('/admin/form-steps'), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(stepData),
  });

  if (!response.ok) {
    throw new Error("Failed to create form step");
  }

  const data = await response.json();
  return data.step;
};

export const updateFormStep = async (stepId, stepData, token) => {
  const response = await fetch(getApiUrl(`/admin/form-steps/${stepId}`), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(stepData),
  });

  if (!response.ok) {
    throw new Error("Failed to update form step");
  }

  const data = await response.json();
  return data.step;
};

export const deleteFormStep = async (stepId, token) => {
  const response = await fetch(getApiUrl(`/admin/form-steps/${stepId}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete form step");
  }

  return response.json();
};

export const createFormQuestion = async (questionData, token) => {
  const response = await fetch(getApiUrl('/admin/form-questions'), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(questionData),
  });

  if (!response.ok) {
    throw new Error("Failed to create form question");
  }

  const data = await response.json();
  return data.question;
};

export const updateFormQuestion = async (questionId, questionData, token) => {
  const response = await fetch(getApiUrl(`/admin/form-questions/${questionId}`), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(questionData),
  });

  if (!response.ok) {
    throw new Error("Failed to update form question");
  }

  const data = await response.json();
  return data.question;
};

export const deleteFormQuestion = async (questionId, token) => {
  const response = await fetch(getApiUrl(`/admin/form-questions/${questionId}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete form question");
  }

  return response.json();
};