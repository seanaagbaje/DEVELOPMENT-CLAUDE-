"use client"

import { useState } from "react"
import AppLayout from "./AppLayout"

const DashboardLayout = ({
  children,
  sidebar,
  backgroundColor = "gradient",
  showBackgroundImages = true,
  className = "",
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <AppLayout
      backgroundColor={backgroundColor}
      showBackgroundImages={showBackgroundImages}
      centerContent={false}
      padding=""
      className={className}
    >
      <div className="flex min-h-screen">
        {/* Mobile Sidebar Toggle */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden fixed top-4 left-4 z-30 p-2 bg-gray-800 bg-opacity-70 rounded-full"
          aria-label="Open menu"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Mobile Sidebar */}
        {sidebar && (
          <div
            className={`fixed inset-0 z-40 bg-black bg-opacity-50 transition-opacity md:hidden ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={() => setSidebarOpen(false)}
          >
            <div
              className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 bg-opacity-70 backdrop-blur-sm border-r border-gray-700 p-4 transform transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 p-1 text-gray-400 hover:text-white"
                aria-label="Close menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              {sidebar}
            </div>
          </div>
        )}

        {/* Desktop Sidebar */}
        {sidebar && (
          <div className="hidden md:block w-64 bg-gray-800 bg-opacity-50 backdrop-blur-sm border-r border-gray-700 p-4 sm:p-6">
            {sidebar}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 pt-16 sm:pt-0">
          {children}
        </div>
      </div>
    </AppLayout>
  )
}

export default DashboardLayout