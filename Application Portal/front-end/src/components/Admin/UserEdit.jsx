"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAdminAuth } from "../../contexts/AdminAuthContext"
import {
  Users,
  Save,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  User,
  Shield,
  Activity,
  Clock
} from "lucide-react"
import { DashboardLayout, CardLayout } from "../Layout"
import { getUserById, updateUser } from "../../services/adminApi"
import { toast } from "react-toastify"

const UserEdit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { token } = useAdminAuth()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: ""
    },
    status: "active"
  })
  const [formErrors, setFormErrors] = useState({})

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
      setFormData({
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        phone: userData.phone || "",
        address: userData.address || { street: "", city: "", state: "", postalCode: "", country: "" },
        status: userData.status || "active"
      })
    } catch (error) {
      console.error("Error fetching user:", error)
      setError("Failed to fetch user details")
      toast.error("Failed to fetch user details")
    } finally {
      setLoading(false)
    }
  }

  const validateForm = () => {
    const errors = {}

    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required"
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required"
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid"
    }

    if (formData.phone && !/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      errors.phone = "Phone number is invalid"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // --- FIX: Handle nested address fields ---
    if (name.startsWith("address.")) {
      const field = name.split(".")[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error("Please fix the form errors")
      return
    }

    try {
      setSaving(true)
      await updateUser(id, formData, token)
      toast.success("User updated successfully")
      navigate(`/admin/users/${id}`)
    } catch (error) {
      console.error("Error updating user:", error)
      toast.error("Failed to update user")
    } finally {
      setSaving(false)
    }
  }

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

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mr-4">
            <User className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Edit User</h2>
            <p className="text-green-400">Update user information</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() => navigate(`/admin/users/${id}`)}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <ArrowLeft className="w-5 h-5 mr-3" />
          <span>Back to User</span>
        </button>

        <button
          onClick={() => navigate("/admin/users")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <Users className="w-5 h-5 mr-3" />
          <span>All Users</span>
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
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                {user.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt={`${user.firstName}'s profile`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-xl">
                    {user.firstName?.[0] || "U"}
                  </span>
                )}
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">
                  Edit {user.firstName} {user.lastName}
                </h1>
                <p className="text-gray-300 text-lg">Update user information</p>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <form onSubmit={handleSubmit}>
            <CardLayout variant="dashboard" title="Personal Information" className="mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${formErrors.firstName ? 'border-red-500' : 'border-gray-600'
                      }`}
                    placeholder="Enter first name"
                  />
                  {formErrors.firstName && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.firstName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${formErrors.lastName ? 'border-red-500' : 'border-gray-600'
                      }`}
                    placeholder="Enter last name"
                  />
                  {formErrors.lastName && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.lastName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${formErrors.email ? 'border-red-500' : 'border-gray-600'
                        }`}
                      placeholder="Enter email address"
                    />
                  </div>
                  {formErrors.email && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Phone
                  </label>
                  <div className="relative">
                    <Phone className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${formErrors.phone ? 'border-red-500' : 'border-gray-600'
                        }`}
                      placeholder="Enter phone number"
                    />
                  </div>
                  {formErrors.phone && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.phone}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-gray-300 text-sm font-medium mb-2">Street Address</label>
                  <input type="text" name="address.street" value={formData.address.street || ''} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700 border rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">City</label>
                  <input type="text" name="address.city" value={formData.address.city || ''} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700 border rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">State / Province</label>
                  <input type="text" name="address.state" value={formData.address.state || ''} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700 border rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Postal / Zip Code</label>
                  <input type="text" name="address.postalCode" value={formData.address.postalCode || ''} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700 border rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Country</label>
                  <input type="text" name="address.country" value={formData.address.country || ''} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-700 border rounded-lg text-white" />
                </div>
              </div>
            </CardLayout>

            {/* Account Status */}
            <CardLayout variant="dashboard" title="Account Status" className="mb-6">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className={`px-4 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(formData.status)}`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
                <p className="text-gray-400 text-sm mt-2">
                  Active users can log in and use the platform. Inactive users cannot log in. Suspended users are temporarily blocked.
                </p>
              </div>
            </CardLayout>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate(`/admin/users/${id}`)}
                className="px-6 py-3 text-gray-300 hover:text-white transition-colors"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default UserEdit

