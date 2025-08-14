"use client"

import React from "react"
import { useNavigate } from "react-router-dom"
import { UserPlus, LogIn, ArrowRight } from "lucide-react"
import logo from '../assets/images/trade-it-logo.webp'; // Import your logo

const LandingPage = () => {
  const navigate = useNavigate()

  const handleStartApplication = () => {
    navigate('/onboarding/personal-info/1')
  }

  const handleStudentLogin = () => {
    navigate('/auth')
  }

  // Function to redirect to your website
  const goToWebsite = () => {
    window.location.href = 'https://www.tradeitsolutions.com';
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg"
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 md:hidden">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg"
          alt="Mobile Background"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Logo at top-left */}
      <div className="absolute top-4 left-4 md:top-8 md:left-8 z-20">
        <button
          onClick={goToWebsite}
          className="focus:outline-none"
        >
          <img
            src={logo}
            alt="TradeIT Solutions Logo"
            className="h-8 md:h-10 w-auto"
            loading="lazy"
          />
        </button>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        <div className="max-w-4xl mx-auto text-center w-full">
          {/* Welcome Section - Mobile Optimized with more top spacing */}
          <div className="mb-6 md:mb-12 mt-16 md:mt-0">
            <h1 className="text-3xl md:text-6xl font-bold text-white mb-4 md:mb-6">
              Welcome to the TradeIT Application Portal
            </h1>
            <p className="text-lg md:text-2xl text-gray-300 mb-6 md:mb-8 max-w-2xl mx-auto px-2">
              Seriously taken. Carefully vetted. Submit your application for a chance to be part of the TradeIT society.
            </p>
          </div>

          {/* Action Cards - Stacked on Mobile, Horizontally aligned on Desktop */}
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 max-w-3xl mx-auto md:items-stretch">
            {/* New User Card */}
            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white border-opacity-20 hover:bg-opacity-15 transition-all duration-300 group md:flex-1 flex flex-col">
              <div className="flex-grow">
                <div className="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                  <UserPlus className="w-6 h-6 md:w-8 md:h-8 text-white" />
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-white mb-2 md:mb-3">Start Application</h2>
                <p className="text-gray-300 mb-4 md:mb-6 text-sm md:text-base">
                  Begin your journey with our comprehensive application process. We'll guide you through every step to ensure you're ready for success.
                </p>
              </div>
              <button
                onClick={handleStartApplication}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 md:py-4 px-4 md:px-6 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 flex items-center justify-center group-hover:scale-105 text-base md:text-lg mt-auto"
              >
                Start Application
                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 ml-2" />
              </button>
            </div>

            {/* Existing User Card */}
            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white border-opacity-20 hover:bg-opacity-15 transition-all duration-300 group md:flex-1 flex flex-col">
              <div className="flex-grow">
                <div className="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                  <LogIn className="w-6 h-6 md:w-8 md:h-8 text-white" />
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-white mb-2 md:mb-3">Student Login</h2>
                <p className="text-gray-300 mb-4 md:mb-6 text-sm md:text-base">
                  Already a student? Sign in to access your dashboard and continue your trading journey with us.
                </p>
              </div>
              <button
                onClick={handleStudentLogin}
                className="w-full bg-gradient-to-r from-green-600 to-teal-600 text-white font-semibold py-3 md:py-4 px-4 md:px-6 rounded-xl hover:from-green-700 hover:to-teal-700 transition-all duration-300 flex items-center justify-center group-hover:scale-105 text-base md:text-lg mt-auto"
              >
                Student Login
                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 ml-2" />
              </button>
            </div>
          </div>

          {/* Additional Info - Linked Terms */}
          <div className="mt-8 md:mt-12 text-gray-400 text-sm">
            <p>
              By continuing, you agree to our{' '}
              <a
                href="/terms-conditions"
                className="underline hover:text-white transition-colors"
                rel="noopener noreferrer"
              >
                Terms of Service and Privacy Policy
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LandingPage