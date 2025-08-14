"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAdminAuth } from "../../contexts/AdminAuthContext"
import {
  Shield,
  Save,
  ArrowLeft,
  Mail,
  Crown,
  User
} from "lucide-react"
import { DashboardLayout, CardLayout } from "../Layout"
import { getAllAdmins, updateAdmin, updateSupportAdmin } from "../../services/adminApi"
import { toast } from "react-toastify"

const AdminEdit = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { token, admin: currentAdmin } = useAdminAuth()
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "admin"
  })
  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    if (id && token) {
      fetchAdmin()
    }
  }, [id, token])

  const fetchAdmin = async () => {
    try {
      setLoading(true)
      setError(null)
      // Since there's no getAdminById, we'll get all admins and filter
      const adminsData = await getAllAdmins(token)
      const foundAdmin = adminsData.find(admin => admin._id === id)

      if (foundAdmin) {
        setAdmin(foundAdmin)
        setFormData({
          firstName: foundAdmin.firstName || "",
          lastName: foundAdmin.lastName || "",
          email: foundAdmin.email || "",
          role: foundAdmin.role || "admin"
        })
      } else {
        setError("Admin not found")
      }
    } catch (error) {
      console.error("Error fetching admin:", error)
      setError("Failed to fetch admin details")
      toast.error("Failed to fetch admin details")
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

    if (!formData.role) {
      errors.role = "Role is required"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ""
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error("Please fix the form errors")
      return
    }

    try {
      setSaving(true)
      formData.role==="support" ? await updateSupportAdmin(id, formData, token) : await updateAdmin(id, formData, token)
      toast.success("Admin updated successfully")
      navigate(`/admin/admins/${id}`)
    } catch (error) {
      console.error("Error updating admin:", error)
      toast.error("Failed to update admin")
    } finally {
      setSaving(false)
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case "super-admin":
        return "bg-yellow-500 bg-opacity-20 text-yellow-400"
      case "admin":
        return "bg-blue-500 bg-opacity-20 text-blue-400"
      default:
        return "bg-gray-500 bg-opacity-20 text-gray-400"
    }
  }

  const getRoleIcon = (role) => {
    switch (role) {
      case "super-admin":
        return <Crown className="w-4 h-4 text-yellow-500" />
      case "admin":
        return <Shield className="w-4 h-4 text-blue-500" />
      default:
        return <User className="w-4 h-4 text-gray-500" />
    }
  }

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-yellow-500 rounded-full flex items-center justify-center mr-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Edit Admin</h2>
            <p className="text-green-400">Update admin information</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() => navigate(`/admin/admins/${id}`)}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <ArrowLeft className="w-5 h-5 mr-3" />
          <span>Back to Admin</span>
        </button>

        <button
          onClick={() => navigate("/admin/admins")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <Shield className="w-5 h-5 mr-3" />
          <span>All Admins</span>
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
          <p className="text-white ml-4">Loading admin details...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !admin) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-6 text-center">
              <h2 className="text-xl font-bold text-red-400 mb-2">Error Loading Admin</h2>
              <p className="text-red-300 mb-4">{error || "Admin not found"}</p>
              <button
                onClick={fetchAdmin}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors mr-4"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate("/admin/admins")}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Back to Admins
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  // Prevent editing own account
  if (currentAdmin?._id === admin._id) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-yellow-500 bg-opacity-20 border border-yellow-500 rounded-lg p-6 text-center">
              <h2 className="text-xl font-bold text-yellow-400 mb-2">Cannot Edit Own Account</h2>
              <p className="text-yellow-300 mb-4">You cannot edit your own admin account for security reasons.</p>
              <button
                onClick={() => navigate("/admin/admins")}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
              >
                Back to Admins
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
                Edit {admin.firstName} {admin.lastName}
              </h1>
              <p className="text-gray-300 text-lg">Update admin information</p>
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

                <div className="md:col-span-2">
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
              </div>
            </CardLayout>

            {/* Role Management */}
            {(currentAdmin?.role === "super-admin") && (
              <CardLayout variant="dashboard" title="Role & Permissions" className="mb-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Role *
                  </label>
                  <div className="flex items-center space-x-2 mb-2">
                    {getRoleIcon(formData.role)}
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className={`px-4 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${getRoleColor(formData.role)}`}
                    >
                      <option className="text-black" value="admin">Admin</option>
                      <option className="text-black" value="super-admin">Super Admin</option>
                      <option className="text-black" value="support">Support</option>

                    </select>
                  </div>
                  {formErrors.role && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.role}</p>
                  )}
                  <div className="mt-4 p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                    <h4 className="text-white font-medium mb-2">Role Permissions:</h4>
                    <ul className="text-gray-300 text-sm space-y-1">
                      <li>• Support: Can manage users</li>
                      <li>• Admin: Can manage users and review applications</li>
                      <li>• Super Admin: All admin permissions plus admin management</li>
                    </ul>
                  </div>
                </div>
              </CardLayout>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate(`/admin/admins/${id}`)}
                className="px-6 py-3 text-gray-300 hover:text-white transition-colors"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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

export default AdminEdit