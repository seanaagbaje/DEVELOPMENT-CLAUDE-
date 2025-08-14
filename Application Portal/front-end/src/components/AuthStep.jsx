"use client"

import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { ArrowLeftCircle, Mail, Eye, EyeOff } from "lucide-react"
import { register, login } from "../services/api"
import { toast } from "react-toastify"
import { GoogleLogin } from "@react-oauth/google"
import ProgressBar from "../components/ProgressBar"; // Corrected import path
import logo from "../assets/images/trade-it-logo.webp"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const AuthStep = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login: authLogin, formData: authFormData } = useAuth()

  // --- LOGIC FOR PROGRESS BAR ---
  // Show progress bar ONLY if coming from the onboarding flow (e.g., from terms page)
  // or from the pricing page. Do NOT show if coming directly to /auth for login.
  const showProgressBar = location.state?.fromPricing || location.pathname.includes('onboarding');

  // Default to the "Sign In" view if coming from the "Student Login" button
  const [isSignUp, setIsSignUp] = useState(location.state?.fromPricing || location.state?.signUp || false);

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: location.state?.formData?.firstName || authFormData.name?.split(" ")[0] || "",
    lastName: location.state?.formData?.lastName || authFormData.name?.split(" ")[1] || "",
    email: location.state?.formData?.email || authFormData.email || "",
    phone: location.state?.formData?.phone || authFormData.phone || "",
    address: location.state?.formData?.address || authFormData.address || "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const goToWebsite = () => {
    window.location.href = 'https://www.tradeitsolutions.com';
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)

  if (isSignUp) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email address");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      setLoading(false);
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      toast.error("Password must include at least one special character");
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match");
      setLoading(false);
      return;
    }
    if (!formData.agreeToTerms) {
      toast.error("You must agree to the terms");
      setLoading(false);
      return;
    }
  }

  try {
    if (isSignUp) {
      const registrationData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        address: {
          street: authFormData.streetAddress || '',
          city: authFormData.city || '',
          state: authFormData.state || '',
          postalCode: authFormData.zipCode || '',
          country: authFormData.country || '',
        },
        // Add the selected payment plan from location state
        selectedPaymentPlan: location.state?.selectedPlan || 'not_selected'
      };
      await register(registrationData);
      toast.success("Registration successful! Please log in to continue.")
      setIsSignUp(false)
      setFormData((prev) => ({ ...prev, password: "", confirmPassword: "", agreeToTerms: false }))
    } else {
      const result = await login({ email: formData.email, password: formData.password });
      await authLogin(result.token, result.userId);
    }
  } catch (err) {
    const errorMessage = err.message || (isSignUp ? "Registration failed." : "Invalid email or password.");
    toast.error(errorMessage);
  } finally {
    setLoading(false)
  }
}

  const handlePrev = () => {
    // If we are in the onboarding flow, go back to terms. Otherwise, go to landing page.
    if (showProgressBar) {
      navigate("/onboarding/terms");
    } else {
      navigate("/");
    }
  }

  const showTermsConditions = () => {
    navigate("/terms-conditions")
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      })
      const result = await res.json()
      if (result.token && result.userId) {
        await authLogin(result.token, result.userId)
        toast.success("Logged in with Google!")
      } else {
        toast.error(result.error || "Google authentication failed")
      }
    } catch (err) {
      toast.error("Google authentication failed")
    }
  }

  return (
    <div className="min-h-screen bg-neutral-900 relative overflow-hidden">
      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block">
        <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg" alt="Background" className="w-full h-full object-cover" loading="lazy" />
      </div>
      <div className="absolute inset-0 md:hidden">
        <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg" alt="Mobile Background" className="w-full h-full object-cover" loading="lazy" />
      </div>

      <div className="relative z-10">
        {/* Website Logo */}
        <div className="absolute top-4 left-4 md:top-8 md:left-8 z-50">
          <button onClick={goToWebsite} className="focus:outline-none">
            <img src={logo} alt="TradeIT Solutions Logo" className="h-8 md:h-16 w-auto" loading="lazy" />
          </button>
        </div>

        {showProgressBar && <ProgressBar progress={75} showPercent={true} />}

        <div className="flex items-center justify-center min-h-screen p-4 md:p-8">
          <div className="w-full max-w-lg">
            {/* Step Indicator */}
            <div className="flex items-center text-white mb-8 md:mb-16">
              <button onClick={handlePrev} className="flex items-center justify-center rounded-full mr-3">
                <ArrowLeftCircle className="w-6 h-6 md:w-8 md:h-8" />
              </button>
              {showProgressBar && <span className="text-xs md:text-sm">Step 3 of 4</span>}
            </div>
            {/* Form card */}
            <div className="bg-black/0 backdrop-blur-2xl border border-indigo-500/50 rounded-2xl md:rounded-3xl p-6 md:p-10 shadow-2xl">
              <div className="space-y-4 md:space-y-6">
                {/* Header */}
                <div className="space-y-2">
                  <h1 className="text-2xl md:text-4xl font-normal text-white leading-[1.3] md:leading-[50px]">
                    {isSignUp ? "Create an Account" : "Sign In"}
                  </h1>
                  <p className="text-base md:text-xl font-normal text-white leading-normal">
                    {isSignUp ? (
                      <> Already have an account?{" "} <button type="button" onClick={() => setIsSignUp(false)} className="text-indigo-500 underline hover:text-indigo-400"> Sign in </button> </>
                    ) : (
                      <> Don't have an account?{" "} <button type="button" onClick={() => setIsSignUp(true)} className="text-indigo-500 underline hover:text-indigo-400"> Create Account </button> </>
                    )}
                  </p>
                </div>

                {/* Form fields */}
                <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
                  {isSignUp && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                      <input type="text" placeholder="First name" value={formData.firstName} onChange={(e) => handleInputChange("firstName", e.target.value)} className="input-auth" required />
                      <input type="text" placeholder="Last name" value={formData.lastName} onChange={(e) => handleInputChange("lastName", e.target.value)} className="input-auth" required />
                    </div>
                  )}
                  <div className="relative">
                    <input type="email" placeholder="Email" value={formData.email} onChange={(e) => handleInputChange("email", e.target.value)} className="input-auth" required />
                    {!isSignUp && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="bg-indigo-500 rounded-md p-1 shadow-[0px_0px_40px_0px_rgba(88,93,239,1.00)]">
                          <Mail className="w-3 h-3 md:w-4 md:h-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} placeholder={isSignUp ? "Enter your password" : "Password"} value={formData.password} onChange={(e) => handleInputChange("password", e.target.value)} className="input-auth" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                      {showPassword ? <EyeOff className="w-4 h-4 md:w-5 md:h-5" /> : <Eye className="w-4 h-4 md:w-5 md:h-5" />}
                    </button>
                  </div>
                  {isSignUp && (
                    <div className="relative">
                      <input type={showConfirmPassword ? "text" : "password"} placeholder="Confirm your password" value={formData.confirmPassword} onChange={(e) => handleInputChange("confirmPassword", e.target.value)} className="input-auth" required />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                        {showConfirmPassword ? <EyeOff className="w-4 h-4 md:w-5 md:h-5" /> : <Eye className="w-4 h-4 md:w-5 md:h-5" />}
                      </button>
                    </div>
                  )}
                  {!isSignUp && (
                    <div className="text-left">
                      <button type="button" className="text-white text-sm hover:text-gray-300" onClick={() => navigate('/forgot-password')}> Forgot password? </button>
                    </div>
                  )}
                  {isSignUp && (
                    <div className="flex items-start space-x-2">
                      <input type="checkbox" id="terms" checked={formData.agreeToTerms} onChange={(e) => handleInputChange("agreeToTerms", e.target.checked)} className="w-4 h-4 md:w-5 md:h-5 mt-1 text-indigo-600 bg-white border-zinc-300 rounded focus:ring-indigo-500 focus:ring-2" required />
                      <label htmlFor="terms" className="text-sm md:text-base font-medium text-white"> I agree to the{" "} <button type="button" onClick={showTermsConditions} className="text-indigo-500 underline hover:text-indigo-400"> Terms of Service and Privacy Policy </button> </label>
                    </div>
                  )}
                  <button type="submit" disabled={loading} className={`w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium text-base md:text-xl py-3 md:py-4 rounded-lg transition-colors ${loading ? "opacity-70 cursor-not-allowed" : ""}`}>
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 md:h-5 md:w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg> Processing...
                      </span>
                    ) : isSignUp ? "Create account" : "Sign In"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthStep;
