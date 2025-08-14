"use client"

import React, { useState, useEffect } from "react"
import { useNavigate, Outlet, useLocation, NavLink } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import {
  UserCircle,
  LogOut,
  User,
  Briefcase,
  Settings,
  Menu,
  X,
  ArrowLeftCircle
} from "lucide-react"

const DashboardLayout = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth(); // We only need `user` and the `logout` function.
  const location = useLocation()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // This effect closes the mobile sidebar when the user navigates to a new page.
  useEffect(() => {
    if (isSidebarOpen) {
      setIsSidebarOpen(false)
    }
  }, [location])

  const isDashboardHome = location.pathname === '/dashboard'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block">
        <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg" alt="Background" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 md:hidden">
        <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg" alt="Mobile Background" className="w-full h-full object-cover" />
      </div>

      <div className="relative z-10 min-h-screen flex">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <div className={`fixed top-0 left-0 md:relative z-30 w-80 min-h-screen bg-gray-800 bg-opacity-50 backdrop-blur-sm border-r border-gray-700 p-6 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:flex flex-col`}>
          <button className="md:hidden absolute top-4 right-4 text-white" onClick={() => setIsSidebarOpen(false)}>
            <X className="w-6 h-6" />
          </button>

          {/* Profile Section */}
          <div className="mb-8">
            <div className="flex items-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center mr-4 overflow-hidden">
                {user?.profilePhoto ? (
                  <img src={user.profilePhoto} alt="Profile" className="w-16 h-16 object-cover rounded-full" />
                ) : (
                  <UserCircle className="w-10 h-10 text-white" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Hi {user?.firstName || 'User'}</h2>
                <p className="text-blue-400">{user?.email || 'user@example.com'}</p>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-2 mb-8 flex-1">
            <NavLink to="/dashboard" end className={({ isActive }) => `flex items-center p-3 rounded-lg transition-colors ${isActive ? "bg-purple-900 bg-opacity-70 text-white" : "text-gray-300 hover:bg-gray-700 hover:bg-opacity-30"}`}>
              <User className="w-5 h-5 mr-3" /> Dashboard
            </NavLink>
            <NavLink to="/dashboard/personal-info" className={({ isActive }) => `flex items-center p-3 rounded-lg transition-colors ${isActive ? "bg-purple-900 bg-opacity-70 text-white" : "text-gray-300 hover:bg-gray-700 hover:bg-opacity-30"}`}>
              <User className="w-5 h-5 mr-3" /> Personal Information
            </NavLink>
            <NavLink to="/dashboard/application" className={({ isActive }) => `flex items-center p-3 rounded-lg transition-colors ${isActive ? "bg-purple-900 bg-opacity-70 text-white" : "text-gray-300 hover:bg-gray-700 hover:bg-opacity-30"}`}>
              <Briefcase className="w-5 h-5 mr-3" /> Application
            </NavLink>
            <NavLink to="/dashboard/settings" className={({ isActive }) => `flex items-center p-3 rounded-lg transition-colors ${isActive ? "bg-purple-900 bg-opacity-70 text-white" : "text-gray-300 hover:bg-gray-700 hover:bg-opacity-30"}`}>
              <Settings className="w-5 h-5 mr-3" /> Settings
            </NavLink>
          </nav>

          {/* Logout Button */}
          <button onClick={logout} className="flex items-center p-3 rounded-lg text-gray-300 hover:text-white hover:bg-gray-700 hover:bg-opacity-30 transition-colors w-full">
            <LogOut className="w-5 h-5 mr-3" /> Log out
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 md:p-8 overflow-auto">
          <div className="flex items-center justify-between mb-4 md:hidden">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center mr-3 overflow-hidden">
                {user?.profilePhoto ? (
                  <img src={user.profilePhoto} alt="Profile" className="w-10 h-10 object-cover rounded-full" />
                ) : (
                  <UserCircle className="w-6 h-6 text-white" />
                )}
              </div>
              <h2 className="text-xl font-bold text-white">{user?.firstName || 'User'}</h2>
            </div>
            <button onClick={() => setIsSidebarOpen(true)} className="text-white p-2">
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {!isDashboardHome && (
            <button onClick={() => navigate('/dashboard')} className="flex items-center text-white mb-4 md:mb-6">
              <ArrowLeftCircle className="w-6 h-6 md:w-8 md:h-8 mr-2" />
            </button>
          )}
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout;
