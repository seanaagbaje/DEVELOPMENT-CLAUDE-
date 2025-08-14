"use client"
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { AuthProvider } from "./contexts/AuthContext"
import { AdminAuthProvider } from "./contexts/AdminAuthContext"
import { CookiesProvider } from "./contexts/CookiesContext" // NEW IMPORT
import ProtectedRoute from "./components/ProtectedRoute"
import PublicRoute from "./components/PublicRoute"
import LandingPage from "./components/LandingPage"
import PersonalInfoStep from "./components/PersonalInfoStep"
import TermsAndPricingStep from "./components/TermsAndPricingStep"
import AuthStep from "./components/AuthStep"
import ForgotPasswordPage from "./components/ForgotPasswordPage"
import ResetPasswordPage from "./components/ResetPasswordPage"
import TermsConditionsPage from "./components/TermsConditionsPage"
import ApplicationForm from "./components/ApplicationForm"
import DashboardLayout from "./components/DashboardLayout"
import DashboardHome from "./components/dashboard/DashboardHome"
import "./App.css"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import PersonalInfo from "./components/dashboard/PersonalInfo"
import ApplicationPage from "./components/dashboard/ApplicationPage"
import SettingsPage from "./components/dashboard/SettingsPage"
import AdminAuthStep from "./components/Admin/AdminAuth"
import AdminRoutes from "./components/Admin/AdminRoutes"
import { useEffect } from "react"

// NEW COOKIE COMPONENTS
import CookieBanner from "./components/cookies/CookieBanner"
import CookieBtn from "./components/cookies/CookieBtn"
import CookiePreferencesModal from "./components/cookies/CookiePreferencesModal"

// Component to handle dynamic title updates
const TitleUpdater = () => {
  const location = useLocation()

  useEffect(() => {
    const updateTitle = () => {
      const path = location.pathname
      const params = new URLSearchParams(location.search)

      // Robust step extraction: use last path segment if numeric, else fallback to ?step=
      const segments = path.split("/").filter(Boolean)
      const lastSeg = segments[segments.length - 1] || ""
      const stepFromPath = /^\d+$/.test(lastSeg) ? Number(lastSeg) : null
      const stepFromQuery = Number(params.get("step")) || null
      const step = stepFromPath || stepFromQuery || 1

      let title = "TradeIT Solutions | Application Portal"

      if (path === "/") {
        title = "TradeIT Solutions | Apply Now"
      } else if (path.startsWith("/onboarding/personal-info")) {
        title = `Personal Information Step ${step} | TradeIT Solutions`
      } else if (path === "/personal-info") {
        title = "Personal Information | TradeIT Solutions"
      } else if (path === "/onboarding/terms" || path === "/terms-pricing") {
        title = "Terms & Pricing | TradeIT Solutions"
      } else if (path === "/auth") {
        title = "Sign In | TradeIT Solutions"
      } else if (path === "/forgot-password" || path.includes("/reset-password")) {
        title = "Reset Password | TradeIT Solutions"
      } else if (path === "/terms-conditions") {
        title = "Terms & Conditions | TradeIT Solutions"
      } else if (path.includes("/application/")) {
        title = `Application Step ${step} | TradeIT Solutions`
      } else if (path === "/dashboard") {
        title = "Dashboard | TradeIT Solutions"
      } else if (path === "/dashboard/personal-info") {
        title = "Personal Information | TradeIT Solutions"
      } else if (path === "/dashboard/application") {
        title = "Application | TradeIT Solutions"
      } else if (path === "/dashboard/settings") {
        title = "Settings | TradeIT Solutions"
      } else if (path === "/admin/auth") {
        title = "Admin Login | TradeIT Solutions"
      } else if (path.startsWith("/admin/")) {
        title = "Admin Panel | TradeIT Solutions"
      }

      document.title = title
    }

    updateTitle()
  }, [location])

  return null
}

function App() {
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <CookiesProvider>
          <AuthProvider>
            <AdminAuthProvider>
              <div className="App">
                <TitleUpdater />

                <Routes>
                  {/* Public Routes */}
                  <Route
                    path="/"
                    element={
                      <PublicRoute>
                        <LandingPage />
                      </PublicRoute>
                    }
                  />

                  {/* New onboarding routes - these match your navigate calls */}
                  <Route
                    path="/onboarding/personal-info"
                    element={<Navigate to="/onboarding/personal-info/1" replace />}
                  />
                  <Route
                    path="/onboarding/personal-info/:step"
                    element={
                      <PublicRoute>
                        <PersonalInfoStep />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path="/onboarding/terms"
                    element={
                      <PublicRoute>
                        <TermsAndPricingStep />
                      </PublicRoute>
                    }
                  />

                  {/* Backward compatible routes you already had */}
                  <Route
                    path="/personal-info"
                    element={
                      <PublicRoute>
                        <PersonalInfoStep />
                      </PublicRoute>
                    }
                  />
                  <Route
                    path="/terms-pricing"
                    element={
                      <PublicRoute>
                        <TermsAndPricingStep />
                      </PublicRoute>
                    }
                  />

                  <Route
                    path="/auth"
                    element={
                      <PublicRoute>
                        <AuthStep />
                      </PublicRoute>
                    }
                  />

                  <Route
                    path="/forgot-password"
                    element={
                      <PublicRoute>
                        <ForgotPasswordPage />
                      </PublicRoute>
                    }
                  />

                  <Route
                    path="/reset-password/:token"
                    element={
                      <PublicRoute>
                        <ResetPasswordPage />
                      </PublicRoute>
                    }
                  />

                  <Route
                    path="/terms-conditions"
                    element={
                      <PublicRoute>
                        <TermsConditionsPage />
                      </PublicRoute>
                    }
                  />

                  {/* Protected User Routes */}
                  <Route
                    path="/application/:step"
                    element={
                      <ProtectedRoute>
                        <ApplicationForm />
                      </ProtectedRoute>
                    }
                  />

                  {/* DASHBOARD AS NESTED ROUTES (fix for Outlet) */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<DashboardHome />} />
                    <Route path="personal-info" element={<PersonalInfo />} />
                    <Route path="application" element={<ApplicationPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                  </Route>

                  {/* Admin Routes */}
                  <Route path="/admin/auth" element={<AdminAuthStep />} />
                  <Route path="/admin/*" element={<AdminRoutes />} />

                  {/* Catch all redirect */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>

                {/* COOKIE SYSTEM COMPONENTS */}
                <CookieBanner />
                <CookieBtn />
                <CookiePreferencesModal />

                <ToastContainer
                  position="top-right"
                  autoClose={5000}
                  hideProgressBar={false}
                  newestOnTop={false}
                  closeOnClick
                  rtl={false}
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                  theme="colored"
                />
              </div>
            </AdminAuthProvider>
          </AuthProvider>
        </CookiesProvider>
      </Router>
    </GoogleOAuthProvider>
  )
}

export default App
