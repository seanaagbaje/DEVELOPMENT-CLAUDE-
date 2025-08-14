"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import {
  Shield,
  Save,
  ArrowLeft,
  Mail,
  Crown,
  User,
  Lock,
  UserPlus,
} from "lucide-react";
import { DashboardLayout, CardLayout } from "../Layout";
import { createAdmin, createSupportAdmin } from "../../services/adminApi";
import { toast } from "react-toastify";

const AdminCreate = () => {
  const navigate = useNavigate();
  const { token, admin: currentAdmin } = useAdminAuth();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "admin",
  });
  const [formErrors, setFormErrors] = useState({});

  // Only allow super-admin to create admins
  if (currentAdmin?.role !== "super-admin") {
    return (
      <DashboardLayout>
        <div className="p-8 flex items-center justify-center">
          <div className="text-center max-w-md">
            <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Super Admin Required
            </h2>
            <p className="text-gray-300 mb-6">
              Only super administrators can create new admin accounts.
            </p>
            <button
              onClick={() => navigate("/admin/admins")}
              className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              Back to Admins
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const validateForm = () => {
    const errors = {};

    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required";
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid";
    }

    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = "Please confirm password";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (!formData.role) {
      errors.role = "Role is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the form errors");
      return;
    }

    try {
      setSaving(true);
      const adminData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      const newAdmin =
        adminData.role === "support"
          ? await createSupportAdmin(adminData, token)
          : await createAdmin(adminData, token);
      toast.success("Admin created successfully");

      navigate(
        `/admin/admins/${
          adminData.role === "support"
            ? newAdmin.support._id
            : newAdmin.admin._id
        }`
      );
    } catch (error) {
      console.error("Error creating admin:", error);
      toast.error("Failed to create admin");
    } finally {
      setSaving(false);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "super-admin":
        return "bg-yellow-500 bg-opacity-20 text-yellow-400";
      case "admin":
        return "bg-blue-500 bg-opacity-20 text-blue-400";
      default:
        return "bg-gray-500 bg-opacity-20 text-gray-400";
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "super-admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "admin":
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return <User className="w-4 h-4 text-gray-500" />;
    }
  };

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mr-4">
            <UserPlus className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Create Admin</h2>
            <p className="text-purple-400">Add new administrator</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() => navigate("/admin/admins")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <ArrowLeft className="w-5 h-5 mr-3" />
          <span>Back to Admins</span>
        </button>

        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <span>← Dashboard</span>
        </button>
      </nav>
    </>
  );

  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              Create New Admin
            </h1>
            <p className="text-gray-300 text-lg">
              Add a new administrator to the platform
            </p>
          </div>

          {/* Create Form */}
          <form onSubmit={handleSubmit}>
            <CardLayout
              variant="dashboard"
              title="Personal Information"
              className="mb-6"
            >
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
                    className={`w-full px-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${
                      formErrors.firstName
                        ? "border-red-500"
                        : "border-gray-600"
                    }`}
                    placeholder="Enter first name"
                  />
                  {formErrors.firstName && (
                    <p className="text-red-400 text-sm mt-1">
                      {formErrors.firstName}
                    </p>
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
                    className={`w-full px-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${
                      formErrors.lastName ? "border-red-500" : "border-gray-600"
                    }`}
                    placeholder="Enter last name"
                  />
                  {formErrors.lastName && (
                    <p className="text-red-400 text-sm mt-1">
                      {formErrors.lastName}
                    </p>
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
                      className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${
                        formErrors.email ? "border-red-500" : "border-gray-600"
                      }`}
                      placeholder="Enter email address"
                    />
                  </div>
                  {formErrors.email && (
                    <p className="text-red-400 text-sm mt-1">
                      {formErrors.email}
                    </p>
                  )}
                </div>
              </div>
            </CardLayout>

            {/* Security Information */}
            <CardLayout
              variant="dashboard"
              title="Security Information"
              className="mb-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${
                        formErrors.password
                          ? "border-red-500"
                          : "border-gray-600"
                      }`}
                      placeholder="Enter password"
                    />
                  </div>
                  {formErrors.password && (
                    <p className="text-red-400 text-sm mt-1">
                      {formErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 ${
                        formErrors.confirmPassword
                          ? "border-red-500"
                          : "border-gray-600"
                      }`}
                      placeholder="Confirm password"
                    />
                  </div>
                  {formErrors.confirmPassword && (
                    <p className="text-red-400 text-sm mt-1">
                      {formErrors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>
            </CardLayout>

            {/* Role Management */}
            <CardLayout
              variant="dashboard"
              title="Role & Permissions"
              className="mb-6"
            >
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
                    className={`px-4 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${getRoleColor(
                      formData.role
                    )}`}
                  >
                    <option value="admin">Admin</option>
                    <option value="super-admin">Super Admin</option>
                    <option value="support">Support</option>
                  </select>
                </div>
                {formErrors.role && (
                  <p className="text-red-400 text-sm mt-1">{formErrors.role}</p>
                )}
                <div className="mt-4 p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                  <h4 className="text-white font-medium mb-2">
                    Role Permissions:
                  </h4>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• Admin: Can manage users and review applications</li>
                    <li>
                      • Super Admin: All admin permissions plus admin management
                    </li>
                    <li>• Support: Can review applications</li>
                  </ul>
                </div>
              </div>
            </CardLayout>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate("/admin/admins")}
                className="px-6 py-3 text-gray-300 hover:text-white transition-colors"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Create Admin
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminCreate;
