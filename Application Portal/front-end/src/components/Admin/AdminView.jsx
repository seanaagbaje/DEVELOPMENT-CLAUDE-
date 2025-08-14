"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import {
  Shield,
  Edit,
  ArrowLeft,
  Mail,
  Calendar,
  Crown,
  User,
  Activity,
} from "lucide-react";
import { DashboardLayout, CardLayout } from "../Layout";
import { getAllAdmins } from "../../services/adminApi";
import { toast } from "react-toastify";

const AdminView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { token, admin: currentAdmin } = useAdminAuth();
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id && token) {
      fetchAdmin();
    }
  }, [id, token]);

  const fetchAdmin = async () => {
    try {
      setLoading(true);
      setError(null);
      // Since there's no getAdminById, we'll get all admins and filter
      const adminsData = await getAllAdmins(token);
      const foundAdmin = adminsData.find((admin) => admin._id === id);

      if (foundAdmin) {
        setAdmin(foundAdmin);
      } else {
        setError("Admin not found");
      }
    } catch (error) {
      console.error("Error fetching admin:", error);
      setError("Failed to fetch admin details");
      toast.error("Failed to fetch admin details");
    } finally {
      setLoading(false);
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
      case "support":
        return <User className="w-4 h-4 text-gray-500" />;
      default:
        return <User className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case "super-admin":
        return "Super Admin";
      case "admin":
        return "Admin";
      case "support":
        return "Support";
      default:
        return "Admin";
    }
  };

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mr-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Admin Details</h2>
            <p className="text-yellow-400">View admin information</p>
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

  if (loading) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
          <p className="text-white ml-4">Loading admin details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !admin) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-6 text-center">
              <h2 className="text-xl font-bold text-red-400 mb-2">
                Error Loading Admin
              </h2>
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
    );
  }

  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                {admin.firstName} {admin.lastName}
              </h1>
              <p className="text-gray-300 text-lg">Admin Details</p>
            </div>
            {currentAdmin?._id !== admin._id && (
              <button
                onClick={() => navigate(`/admin/admins/${admin._id}/edit`)}
                className="flex items-center px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
              >
                <Edit className="w-5 h-5 mr-2" />
                Edit Admin
              </button>
            )}
          </div>

          {/* Admin Profile Card */}
          <CardLayout variant="dashboard" className="mb-6">
            <div className="flex items-start space-x-6">
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-2xl">
                  {(admin.firstName && admin.firstName[0]) ||
                    (admin.email && admin.email[0]) ||
                    "A"}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <h2 className="text-2xl font-bold text-white">
                    {admin.firstName} {admin.lastName}
                  </h2>
                  <div
                    className={`px-3 py-1 rounded-full text-sm flex items-center space-x-2 ${getRoleColor(
                      admin.role
                    )}`}
                  >
                    {getRoleIcon(admin.role)}
                    <span>{getRoleDisplayName(admin.role)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center text-gray-300">
                    <Mail className="w-5 h-5 mr-3 text-blue-400" />
                    <span>{admin.email}</span>
                  </div>
                  <div className="flex items-center text-gray-300">
                    <Calendar className="w-5 h-5 mr-3 text-purple-400" />
                    <span>
                      Created {new Date(admin.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardLayout>

          {/* Personal Information */}
          <CardLayout
            variant="dashboard"
            title="Personal Information"
            className="mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  First Name
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {admin.firstName || "Not provided"}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Last Name
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {admin.lastName || "Not provided"}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Email
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {admin.email}
                </div>
              </div>
            </div>
          </CardLayout>

          {/* Account Information */}
          <CardLayout variant="dashboard" title="Account Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Admin ID
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white font-mono text-sm">
                  {admin._id}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Role
                </label>
                <div
                  className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg ${getRoleColor(
                    admin.role
                  )}`}
                >
                  {getRoleIcon(admin.role)}
                  <span>{getRoleDisplayName(admin.role)}</span>
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Created At
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {new Date(admin.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Last Updated
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {admin.updatedAt
                    ? new Date(admin.updatedAt).toLocaleString()
                    : "Never"}
                </div>
              </div>
            </div>
          </CardLayout>

          {/* Permissions */}
          <CardLayout variant="dashboard" title="Permissions">
            <div className="space-y-4">
              {admin.role !== "support" && (
                <div className="flex items-center justify-between p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <span className="text-white">Manage Users</span>
                  </div>
                  <div className="text-green-400">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-green-400" />
                  <span className="text-white">Review Applications</span>
                </div>
                <div className="text-green-400">
                  <Activity className="w-5 h-5" />
                </div>
              </div>

              {admin.role === "super-admin" && (
                <div className="flex items-center justify-between p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Crown className="w-5 h-5 text-yellow-400" />
                    <span className="text-white">Manage Admins</span>
                  </div>
                  <div className="text-green-400">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>
              )}
            </div>
          </CardLayout>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminView;
