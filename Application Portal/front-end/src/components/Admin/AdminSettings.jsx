"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAdminAuth } from "../../contexts/AdminAuthContext"
import { Settings, User, Lock, Bell, Save, Eye, EyeOff, Upload, X, Camera } from "lucide-react" // Added Camera icon
import { DashboardLayout, CardLayout } from "../Layout"
import {

  updateAdminProfile,
  changeAdminPassword,
  updateAdminSettings,
  uploadAdminProfilePhoto // Import the new API function
} from "../../services/adminApi"
import { toast } from "react-toastify"

const AdminSettings = () => {
  const navigate = useNavigate()
  // Renamed login to updateUserInContext for clarity
  const { admin, token, updateUserInContext } = useAdminAuth()
  const [activeTab, setActiveTab] = useState("profile")
  const [loading, setLoading] = useState(false)
  const [photoUploading, setPhotoUploading] = useState(false);

  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [settingsForm, setSettingsForm] = useState({
    emailNotifications: true,
    pushNotifications: true,
    weeklyReports: true,
    securityAlerts: true,
    twoFactorAuth: false,
  })


  useEffect(() => {
    if (admin) {
      setProfileForm({
        firstName: admin.firstName || "",
        lastName: admin.lastName || "",
        email: admin.email || "",
        phone: admin.phone || "",
        bio: admin.bio || "",
      })
      setProfilePhotoPreview(admin.profilePhoto || null);
    }
  }, [admin])


  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const tempPreviewUrl = URL.createObjectURL(file);
    setProfilePhotoPreview(tempPreviewUrl);

    try {
      setPhotoUploading(true);
      const response = await uploadAdminProfilePhoto(file, token);
      await updateUserInContext();

      toast.success(response.message || "Profile photo updated!");
    } catch (error) {
      toast.error(error.message || "Failed to upload photo.");
      setProfilePhotoPreview(admin.profilePhoto || null);
    } finally {
      setPhotoUploading(false);
      URL.revokeObjectURL(tempPreviewUrl);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateAdminProfile(profileForm, token)
      await updateUserInContext();
      toast.success("Profile updated successfully")
    } catch (error) {
      toast.error("Failed to update profile")
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords don't match")
      return
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters")
      return
    }

    setLoading(true)

    try {
      await changeAdminPassword(
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        token,
      )
      toast.success("Password changed successfully")
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
    } catch (error) {
      toast.error("Failed to change password")
      console.error("Error changing password:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSettingsSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await updateAdminSettings(settingsForm, token)
      toast.success("Settings updated successfully")
    } catch (error) {
      toast.error("Failed to update settings")
      console.error("Error updating settings:", error)
    } finally {
      setLoading(false)
    }
  }

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mr-4">
            <Settings className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Settings</h2>
            <p className="text-indigo-400">Manage your account</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <span>← Back to Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab("profile")}
          className={`flex items-center p-3 rounded-lg transition-colors text-white w-full ${activeTab === "profile" ? "bg-indigo-600 bg-opacity-50" : "bg-gray-700 bg-opacity-30 hover:bg-opacity-50"
            }`}
        >
          <User className="w-5 h-5 mr-3" />
          <span>Profile</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`flex items-center p-3 rounded-lg transition-colors text-white w-full ${activeTab === "security" ? "bg-indigo-600 bg-opacity-50" : "bg-gray-700 bg-opacity-30 hover:bg-opacity-50"
            }`}
        >
          <Lock className="w-5 h-5 mr-3" />
          <span>Security</span>
        </button>

        <button
          onClick={() => setActiveTab("notifications")}
          className={`flex items-center p-3 rounded-lg transition-colors text-white w-full ${activeTab === "notifications"
            ? "bg-indigo-600 bg-opacity-50"
            : "bg-gray-700 bg-opacity-30 hover:bg-opacity-50"
            }`}
        >
          <Bell className="w-5 h-5 mr-3" />
          <span>Notifications</span>
        </button>
      </nav>
    </>
  )


  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Admin Settings</h1>
            <p className="text-gray-300 text-lg">Manage your account preferences and security</p>
          </div>

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <CardLayout variant="dashboard">
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Profile Information</h2>
                  <button
                    type="submit"
                    disabled={loading || photoUploading}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                </div>

                {/* --- UPDATED Profile Photo Section --- */}
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden">
                      {profilePhotoPreview ? (
                        <img
                          src={profilePhotoPreview}
                          alt="Profile Preview"
                          className="w-24 h-24 object-cover rounded-full"
                        />
                      ) : (
                        <User className="w-12 h-12 text-white" />
                      )}
                    </div>
                    {photoUploading && (
                      <div className="absolute inset-0 bg-black bg-opacity-60 rounded-full flex items-center justify-center">
                        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="flex items-center px-4 py-2 bg-gray-700 text-white rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
                      <Upload className="w-4 h-4 mr-2" />
                      {photoUploading ? "Uploading..." : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={photoUploading}
                      />
                    </label>
                    <p className="text-gray-400 text-sm mt-2">JPG, PNG or GIF (max 5MB)</p>
                  </div>
                </div>

                {/* Form Fields (No changes needed here) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-white font-medium mb-2">First Name</label>
                    <input
                      type="text"
                      value={profileForm.firstName}
                      onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">Last Name</label>
                    <input
                      type="text"
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">Phone</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Bio</label>
                  <textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    rows={4}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 resize-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </form>
            </CardLayout>
          )}

          {/* Security Tab (No changes needed here) */}
          {activeTab === "security" && (
            <CardLayout variant="dashboard">
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Security Settings</h2>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? "Updating..." : "Update Password"}
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Current Password</label>
                    <div className="relative">
                      <input
                        type={passwordForm.showCurrentPassword ? "text" : "password"}
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 pr-12 text-white focus:outline-none focus:border-blue-500"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordForm({ ...passwordForm, showCurrentPassword: !passwordForm.showCurrentPassword })}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {passwordForm.showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">New Password</label>
                    <div className="relative">
                      <input
                        type={passwordForm.showNewPassword ? "text" : "password"}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 pr-12 text-white focus:outline-none focus:border-blue-500"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordForm({ ...passwordForm, showNewPassword: !passwordForm.showNewPassword })}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {passwordForm.showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={passwordForm.showConfirmPassword ? "text" : "password"}
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 pr-12 text-white focus:outline-none focus:border-blue-500"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordForm({ ...passwordForm, showConfirmPassword: !passwordForm.showConfirmPassword })}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {passwordForm.showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </CardLayout>
          )}

          {/* Notifications Tab (No changes needed here) */}
          {activeTab === "notifications" && (
            <CardLayout variant="dashboard">
              <form onSubmit={handleSettingsSubmit} className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Notification Preferences</h2>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? "Saving..." : "Save Preferences"}
                  </button>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      key: "emailNotifications",
                      title: "Email Notifications",
                      description: "Receive notifications via email",
                    },
                    {
                      key: "pushNotifications",
                      title: "Push Notifications",
                      description: "Receive push notifications in your browser",
                    },
                    {
                      key: "weeklyReports",
                      title: "Weekly Reports",
                      description: "Get weekly summary reports",
                    },
                    {
                      key: "securityAlerts",
                      title: "Security Alerts",
                      description: "Important security notifications",
                    },
                  ].map((setting) => (
                    <div
                      key={setting.key}
                      className="flex items-center justify-between p-4 bg-gray-700 bg-opacity-30 rounded-lg"
                    >
                      <div>
                        <p className="text-white font-medium">{setting.title}</p>
                        <p className="text-gray-400 text-sm">{setting.description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settingsForm[setting.key]}
                          onChange={(e) => setSettingsForm({ ...settingsForm, [setting.key]: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </form>
            </CardLayout>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AdminSettings
