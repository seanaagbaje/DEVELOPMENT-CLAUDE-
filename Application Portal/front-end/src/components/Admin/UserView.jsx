"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAdminAuth } from "../../contexts/AdminAuthContext"
import {
  Users,
  Edit,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  Shield,
  Activity,
  Clock
} from "lucide-react"
import { DashboardLayout, CardLayout } from "../Layout"
import { getUserById } from "../../services/adminApi"
import { toast } from "react-toastify"

const UserView = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { token } = useAdminAuth()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (id && token) {
      fetchUser()
    }
  }, [id, token])

  const fetchUser = async () => {
    try {
      setLoading(true)
      setError(null)
      const userData = await getUserById(id, token)
      setUser(userData)
    } catch (error) {
      console.error("Error fetching user:", error)
      setError("Failed to fetch user details")
      toast.error("Failed to fetch user details")
    } finally {
      setLoading(false)
    }
  }
  const formatAddress = (address) => {
    if (!address || typeof address !== 'object') {
      return "Not provided";
    }
    const parts = [address.street, address.city, address.state, address.postalCode, address.country];
    return parts.filter(Boolean).join(', ') || "Not provided";
  };
  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-500 bg-opacity-20 text-green-400"
      case "suspended":
        return "bg-red-500 bg-opacity-20 text-red-400"
      case "inactive":
        return "bg-gray-500 bg-opacity-20 text-gray-400"
      default:
        return "bg-gray-500 bg-opacity-20 text-gray-400"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return <Activity className="w-4 h-4 text-green-500" />
      case "suspended":
        return <Shield className="w-4 h-4 text-red-500" />
      case "inactive":
        return <Clock className="w-4 h-4 text-gray-500" />
      default:
        return <User className="w-4 h-4 text-gray-500" />
    }
  }

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-4">
            <User className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">User Details</h2>
            <p className="text-blue-400">View user information</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() => navigate("/admin/users")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <ArrowLeft className="w-5 h-5 mr-3" />
          <span>Back to Users</span>
        </button>

        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <span>← Dashboard</span>
        </button>
      </nav>
    </>
  )

  if (loading) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
          <p className="text-white ml-4">Loading user details...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !user) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-6 text-center">
              <h2 className="text-xl font-bold text-red-400 mb-2">Error Loading User</h2>
              <p className="text-red-300 mb-4">{error || "User not found"}</p>
              <button
                onClick={fetchUser}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors mr-4"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate("/admin/users")}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Back to Users
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-gray-300 text-lg">User Details</p>
            </div>
            <button
              onClick={() => navigate(`/admin/users/${user._id}/edit`)}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit className="w-5 h-5 mr-2" />
              Edit User
            </button>
          </div>

          {/* User Profile Card */}
          <CardLayout variant="dashboard" className="mb-6">
            <div className="flex items-start space-x-6">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                {user.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={`${user.firstName}'s profile`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-2xl">
                    {user.firstName?.[0] || user.email?.[0] || "U"}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <h2 className="text-2xl font-bold text-white">
                    {user.firstName} {user.lastName}
                  </h2>
                  <div className={`px-3 py-1 rounded-full text-sm flex items-center space-x-2 ${getStatusColor(user.status)}`}>
                    {getStatusIcon(user.status)}
                    <span>{user.status || 'active'}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center text-gray-300">
                    <Mail className="w-5 h-5 mr-3 text-blue-400" />
                    <span>{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center text-gray-300">
                      <Phone className="w-5 h-5 mr-3 text-green-400" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {user.address && (
                    <div className="flex items-center text-gray-300 text-left">
                      <MapPin className="w-5 h-5 mr-3 text-red-400" />
                      <span>{formatAddress(user.address)}</span>

                    </div>
                  )}
                  <div className="flex items-center text-gray-300">
                    <Calendar className="w-5 h-5 mr-3 text-purple-400" />
                    <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardLayout>

          {/* Personal Information */}
          <CardLayout variant="dashboard" title="Personal Information" className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">First Name</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {user.firstName || "Not provided"}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Last Name</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {user.lastName || "Not provided"}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Email</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {user.email}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Phone</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {user.phone || "Not provided"}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-400 text-sm font-medium mb-2">Address</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {formatAddress(user.address)}
                </div>
              </div>
            </div>
          </CardLayout>

          {/* Account Information */}
          <CardLayout variant="dashboard" title="Account Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">User ID</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white font-mono text-sm">
                  {user._id}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Status</label>
                <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg ${getStatusColor(user.status)}`}>
                  {getStatusIcon(user.status)}
                  <span>{user.status || 'active'}</span>
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Created At</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {new Date(user.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Last Updated</label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {user.updatedAt ? new Date(user.updatedAt).toLocaleString() : "Never"}
                </div>
              </div>
            </div>
          </CardLayout>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default UserView

