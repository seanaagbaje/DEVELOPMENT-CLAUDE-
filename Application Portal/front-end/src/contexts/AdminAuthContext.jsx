import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// We need an API call to get the current user's profile
import { getAdminProfile } from "../services/adminApi"; // Assuming you'll create this

const AdminAuthContext = createContext();

export const useAdminAuth = () => useContext(AdminAuthContext);

export const AdminAuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("adminToken");
    if (storedToken) {
      setToken(storedToken);
      // Fetch fresh user data on initial load
      getAdminProfile(storedToken)
        .then(adminData => {
          setAdmin(adminData.admin); // Assuming the API returns { admin: ... }
          localStorage.setItem("adminUser", JSON.stringify(adminData.admin));
        })
        .catch(() => {
          // If token is invalid, logout
          logout();
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = (adminUser, adminToken) => {
    setAdmin(adminUser);
    setToken(adminToken);
    localStorage.setItem("adminToken", adminToken);
    localStorage.setItem("adminUser", JSON.stringify(adminUser));
    adminUser.role==="support" ? navigate("/admin/support/applications") : navigate("/admin/dashboard");
  };

  const logout = () => {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/admin/auth");
  };

  // --- NEW & IMPROVED FUNCTION ---
  // This function will fetch the latest admin data from the server
  // and update the context and localStorage.
  const updateUserInContext = async () => {
    if (!token) return;
    try {
      const adminData = await getAdminProfile(token);
      setAdmin(adminData.admin);
      localStorage.setItem("adminUser", JSON.stringify(adminData.admin));
      return adminData.admin; // Return the fresh data
    } catch (error) {
      console.error("Failed to refresh admin context:", error);
      // If it fails (e.g., token expired), log the user out
      logout();
    }
  };

  const isSuperAdmin = () => {
    return admin?.role === "super-admin";
  };

  return (
    <AdminAuthContext.Provider value={{
      admin,
      token,
      isLoading,
      login,
      logout,
      updateUserInContext, // Expose the new function
      isSuperAdmin
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
