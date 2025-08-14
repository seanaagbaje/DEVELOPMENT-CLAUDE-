"use client"

import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import {
  BookOpen,
  Users,
  Settings,
  CheckCircle,
  Clock,
  Mail,
  AlertCircle,
  Phone,
  MapPin,
  Briefcase,
  User,
  Target,
  ExternalLink
} from "lucide-react"

const DashboardHome = () => {
  const navigate = useNavigate()
  const { user, applicationStatus } = useAuth()

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case "In Review":
        return <Clock className="w-5 h-5 text-yellow-500" />
      case "Accepted":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case "Confirmation Email Sent":
        return <Mail className="w-5 h-5 text-blue-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "In Review":
        return "text-yellow-500 bg-yellow-500 bg-opacity-20"
      case "Accepted":
        return "text-green-500 bg-green-500 bg-opacity-20"
      case "Confirmation Email Sent":
        return "text-blue-500 bg-blue-500 bg-opacity-20"
      default:
        return "text-gray-500 bg-gray-500 bg-opacity-20"
    }
  }

  const formatAddress = (address) => {
    if (!address || typeof address !== 'object') {
      return "Not provided";
    }
    const parts = [address.street, address.city, address.state, address.postalCode, address.country];
    return parts.filter(Boolean).join(', ') || "Not provided";
  };

  // --- TradeIT Plan flags & link ---
  const PLAN_LINK = "https://YOUR-CUSTOM-DOMAIN.com/your-plan-page"
  const hasTradeITPlan = Boolean(user?.formData?.tradeItPlanRequested);
  const planRequestedAt = user?.formData?.tradeItPlanRequestedAt
    ? new Date(user.formData.tradeItPlanRequestedAt).toLocaleDateString()
    : null;

  return (
    <div className="max-w-6xl mx-auto select-none">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Welcome back, {user?.firstName || 'User'}!
        </h1>
        <p className="text-gray-300 text-base md:text-lg">
          Here's an overview of your trading journey with us.
        </p>
      </div>

      {/* Application Status Card */}
      <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-gray-700 mb-6 md:mb-8">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center">
            <Briefcase className="w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3" />
            Application Status
          </h2>
          {getStatusIcon(applicationStatus)}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className={`px-3 py-1 md:px-4 md:py-2 rounded-full ${getStatusColor(applicationStatus)}`}>
            <span className="font-semibold text-sm md:text-base">
              {applicationStatus || "Pending"}
            </span>
          </div>

          <div className="text-gray-300 text-sm md:text-base">
            {applicationStatus === "In Review" && "Your application is being reviewed by our team."}
            {applicationStatus === "Accepted" && "Congratulations! Your application has been accepted."}
            {applicationStatus === "Confirmation Email Sent" && "Check your email for next steps."}
            {!applicationStatus && "Your application status will appear here."}
          </div>
        </div>
      </div>

      {/* Personal Information Card */}
      <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-gray-700 mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-bold text-white flex items-center mb-4 md:mb-6">
          <User className="w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3" />
          Personal Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 text-left">
          <div className="space-y-3 md:space-y-4">
            <div className="flex items-center gap-2 md:gap-3">
              <User className="w-4 h-4 md:w-5 md:h-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-gray-400 text-xs md:text-sm">Full Name</p>
                <p className="text-white font-medium text-sm md:text-base">
                  {user?.firstName && user?.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              <Mail className="w-4 h-4 md:w-5 md:h-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-gray-400 text-xs md:text-sm">Email</p>
                <p className="text-white font-medium text-sm md:text-base truncate">
                  {user?.email || "Not provided"}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 md:space-y-4">
            <div className="flex items-center gap-2 md:gap-3">
              <Phone className="w-4 h-4 md:w-5 md:h-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-gray-400 text-xs md:text-sm">Phone</p>
                <p className="text-white font-medium text-sm md:text-base">
                  {user?.phone || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              <MapPin className="w-4 h-4 md:w-5 md:h-5 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-gray-400 text-xs md:text-sm">Address</p>
                <p className="text-white font-medium text-sm md:text-base">
                  {formatAddress(user?.address)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TradeIT Plan */}
      <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-gray-700 mb-6 md:mb-8">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center">
            <Target className="w-5 h-5 md:w-6 md:h-6 mr-2 md:mr-3" />
            TradeIT Plan
          </h2>
          {hasTradeITPlan ? (
            <span className="px-3 py-1 rounded-full text-green-500 bg-green-500 bg-opacity-20 text-sm font-semibold">
              Processed
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-gray-400 bg-gray-400 bg-opacity-20 text-sm font-semibold">
              Not requested
            </span>
          )}
        </div>

        {hasTradeITPlan ? (
          <p className="text-gray-300 text-sm md:text-base">
            Your plan request has been processed {planRequestedAt ? ` (since ${planRequestedAt})` : ""}. Keep an eye on your email.
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-gray-300 text-sm md:text-base">
              You haven’t requested a plan yet. Click below to get started.
            </p>
            <a
              href={PLAN_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors"
            >
              Request your plan <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>
        )}
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div
          className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-gray-700 hover:bg-opacity-40 transition-colors cursor-pointer"
          onClick={() => {
            navigate('/dashboard/application');
            setTimeout(() => window.scrollTo(0, 0), 100);
          }}
        >
          <div className="flex items-center mb-3 md:mb-4">
            <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-blue-500 mr-2 md:mr-3" />
            <h3 className="text-lg md:text-xl font-bold text-white">Application</h3>
          </div>
          <p className="text-gray-300 text-sm md:text-base mb-3 md:mb-4">
            View your application status and details.
          </p>
          <div className="text-blue-400 hover:text-blue-300 font-medium text-sm md:text-base">
            View Application →
          </div>
        </div>

        <div
          className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-gray-700 hover:bg-opacity-40 transition-colors cursor-pointer"
          onClick={() => {
            navigate('/dashboard/personal');
            setTimeout(() => window.scrollTo(0, 0), 100);
          }}
        >
          <div className="flex items-center mb-3 md:mb-4">
            <User className="w-6 h-6 md:w-8 md:h-8 text-green-500 mr-2 md:mr-3" />
            <h3 className="text-lg md:text-xl font-bold text-white">Personal Info</h3>
          </div>
          <p className="text-gray-300 text-sm md:text-base mb-3 md:mb-4">
            Manage your personal information.
          </p>
          <div className="text-green-400 hover:text-green-300 font-medium text-sm md:text-base">
            Update Info →
          </div>
        </div>

        <div
          className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-gray-700 hover:bg-opacity-40 transition-colors cursor-pointer"
          onClick={() => {
            navigate('/dashboard/settings');
            setTimeout(() => window.scrollTo(0, 0), 100);
          }}
        >
          <div className="flex items-center mb-3 md:mb-4">
            <Settings className="w-6 h-6 md:w-8 md:h-8 text-purple-500 mr-2 md:mr-3" />
            <h3 className="text-lg md:text-xl font-bold text-white">Settings</h3>
          </div>
          <p className="text-gray-300 text-sm md:text-base mb-3 md:mb-4">
            Manage your account settings and preferences.
          </p>
          <div className="text-purple-400 hover:text-purple-300 font-medium text-sm md:text-base">
            Open Settings →
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardHome