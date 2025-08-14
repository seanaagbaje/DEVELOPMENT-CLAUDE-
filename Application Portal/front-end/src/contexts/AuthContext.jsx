"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getUserProfile, createApplicationIfNeeded, getDynamicFormData } from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [isApplicationCompleted, setIsApplicationCompleted] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", streetAddress: "", city: "",
    state: "", postalCode: "", country: "", profilePhoto: ""
  });

  // FIXED: Better initialization that persists authentication through page refreshes
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check for multiple possible token storage keys for compatibility
        const storedToken = localStorage.getItem("token") || 
                           localStorage.getItem("authToken") || 
                           localStorage.getItem("auth_token");
        
        const storedUserId = localStorage.getItem("userId") || 
                            localStorage.getItem("user_id");

        if (!storedToken || !storedUserId) {
          console.log("No stored auth data found");
          setIsLoading(false);
          return;
        }

        console.log("Found stored auth data, validating...");
        
        try {
          const profileResponse = await getUserProfile(storedToken);
          const userProfile = profileResponse.user || profileResponse;

          // Update state with stored and fetched data
          setToken(storedToken);
          setUserId(storedUserId);
          setUser(userProfile);
          setIsApplicationCompleted(userProfile.isApplicationCompleted || false);
          setApplicationStatus(userProfile.applicationStatus || null);

          console.log("✅ Auth initialization successful");
        } catch (error) {
          console.error("❌ Auth validation failed:", error);
          // Clear invalid stored data
          localStorage.clear();
          setToken(null);
          setUserId(null);
          setUser(null);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        localStorage.clear();
        setToken(null);
        setUserId(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (authToken, userIdValue) => {
    setIsLoading(true);
    try {
      console.log("Starting login process...");
      
      // Fetch user profile first
      const profileResponse = await getUserProfile(authToken);
      const userProfile = profileResponse.user || profileResponse;
      
      // Store in localStorage immediately
      localStorage.setItem("token", authToken);
      localStorage.setItem("userId", userIdValue);
      
      // Update state
      setToken(authToken);
      setUserId(userIdValue);
      setUser(userProfile);
      setIsApplicationCompleted(userProfile.isApplicationCompleted || false);
      setApplicationStatus(userProfile.applicationStatus || null);
      
      // Create application if needed
      try {
        await createApplicationIfNeeded(userIdValue, authToken);
      } catch (error) {
        console.error("Application creation error:", error);
      }

      // UPDATED ROUTING LOGIC: Application form first, then dashboard
      const userIsApplicationCompleted = userProfile.isApplicationCompleted;
      
      console.log("User application completed:", userIsApplicationCompleted);
      
      if (userIsApplicationCompleted === true) {
        console.log("Redirecting to dashboard - application completed");
        navigate('/dashboard');
      } else {
        // User hasn't completed application - always go to application form
        console.log("Redirecting to application form - application not completed");
        navigate('/application/1');
      }
    } catch (error) {
      console.error('Login failed:', error);
      localStorage.clear();
      setToken(null);
      setUserId(null);
      setUser(null);
      navigate('/auth');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    console.log("Logging out user...");
    setIsLoggingOut(true);
    
    setTimeout(() => {
      localStorage.clear();
      setToken(null);
      setUserId(null);
      setUser(null);
      setIsApplicationCompleted(false);
      setApplicationStatus(null);
      setFormData({
        name: "", email: "", phone: "", streetAddress: "", city: "",
        state: "", postalCode: "", country: "", profilePhoto: ""
      });

      // Perform the external redirect
      window.location.href = 'https://www.tradeitsolutions.com';
    }, 50);
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const isAuthenticated = () => {
    return !!(token && userId && user);
  };

  // Function to refresh user data without logging out
  const refreshUserData = async () => {
    if (!token) return;
    
    try {
      const profileResponse = await getUserProfile(token);
      const userProfile = profileResponse.user || profileResponse;
      setUser(userProfile);
      setIsApplicationCompleted(userProfile.isApplicationCompleted || false);
      setApplicationStatus(userProfile.applicationStatus || null);
      return userProfile;
    } catch (error) {
      console.error("Failed to refresh user data:", error);
      // Don't logout on refresh failure, just log the error
      return null;
    }
  };

  const value = {
    isLoading,
    isLoggingOut,
    token,
    userId,
    user,
    isApplicationCompleted,
    applicationStatus,
    formData,
    login,
    logout,
    updateFormData,
    isAuthenticated,
    setIsApplicationCompleted,
    setApplicationStatus,
    setUser,
    refreshUserData, // Add this for manual refresh
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;