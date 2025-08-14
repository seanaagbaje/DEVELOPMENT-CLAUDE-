"use client";

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoadingScreen from "./LoadingScreen";

const PublicRoute = ({ children, redirectIfAuthenticated = true }) => {
  const { isLoading, isAuthenticated, isApplicationCompleted, user } = useAuth();

  if (isLoading) return <LoadingScreen />;

  if (redirectIfAuthenticated && isAuthenticated()) {
    // UPDATED: Better logic for determining where to redirect authenticated users
    const userIsApplicationCompleted = isApplicationCompleted || user?.isApplicationCompleted;
    
    if (userIsApplicationCompleted === true) {
      return <Navigate to="/dashboard" replace />;
    } else {
      // For users without completed applications, check if they have substantial progress
      // If they have minimal or no progress, send them to dashboard to decide
      // If they have progress, continue with application
      const hasApplicationProgress = user?.formData && Object.keys(user.formData).length > 3;
      
      if (hasApplicationProgress) {
        return <Navigate to="/application/1" replace />;
      } else {
        return <Navigate to="/dashboard" replace />;
      }
    }
  }

  return children;
};

export default PublicRoute;