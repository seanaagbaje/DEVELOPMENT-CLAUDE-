"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import {
  FileText,
  Save,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  User,
  Mail,
  Hourglass,
} from "lucide-react";
import { DashboardLayout, CardLayout } from "../Layout";
import {
  getApplicationById,
  updateApplicationStatus,
} from "../../services/adminApi";
import { toast } from "react-toastify";

const ApplicationEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { token, admin } = useAdminAuth();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    status: "In Review",
    adminNotes: "",
  });

  useEffect(() => {
    if (id && token) {
      fetchApplication();
    }
  }, [id, token]);

  const fetchApplication = async () => {
    try {
      setLoading(true);
      setError(null);

      const applicationData = await getApplicationById(id, token);
      setApplication(applicationData);
      setFormData({
        status: applicationData.status || "In Review",
        adminNotes: applicationData.adminNotes || "",
      });
    } catch (error) {
      console.error("Error fetching application:", error);
      setError("Failed to fetch application details");
      toast.error("Failed to fetch application details");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      await updateApplicationStatus(
        id,
        formData.status,
        token,
        formData.adminNotes
      );
      toast.success("Application status updated successfully");
      navigate(`/admin/applications/${id}`);
    } catch (error) {
      console.error("Error updating application:", error);
      toast.error("Failed to update application status");
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "In Review":
        return "bg-yellow-500 bg-opacity-20 text-yellow-400";
      case "Accepted":
        return "bg-green-500 bg-opacity-20 text-green-400";
      case "Rejected":
        return "bg-red-500 bg-opacity-20 text-red-400";
      case "Waitlisted":
        return "bg-blue-500 bg-opacity-20 text-blue-400";
      default:
        return "bg-gray-500 bg-opacity-20 text-gray-400";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "In Review":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "Accepted":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "Rejected":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "Waitlisted":
        return <Hourglass className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mr-4">
            <FileText className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Update Status</h2>
            <p className="text-orange-400">Review application</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        {admin.role !== "support" && (
          <button
            onClick={() => navigate(`/admin/applications/${id}`)}
            className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
          >
            <ArrowLeft className="w-5 h-5 mr-3" />
            <span>Back to Application</span>
          </button>
        )}

        <button
          onClick={() =>
            admin.role === "support"
              ? navigate("/admin/support/applications")
              : navigate("/admin/applications")
          }
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <FileText className="w-5 h-5 mr-3" />
          <span>All Applications</span>
        </button>
        {admin.role !== "support" && (
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
          >
            <span>← Dashboard</span>
          </button>
        )}
      </nav>
    </>
  );

  if (loading) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
          <p className="text-white ml-4">Loading application details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !application) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-6 text-center">
              <h2 className="text-xl font-bold text-red-400 mb-2">
                Error Loading Application
              </h2>
              <p className="text-red-300 mb-4">
                {error || "Application not found"}
              </p>
              <button
                onClick={fetchApplication}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors mr-4"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate("/admin/applications")}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Back to Applications
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-4 sm:mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2">
              Update Application Status
            </h1>
            <p className="text-gray-300 text-sm sm:text-lg">
              {application.user?.firstName} {application.user?.lastName}
            </p>
          </div>

          {/* Applicant Summary */}
          <CardLayout variant="dashboard" className="mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm sm:text-xl">
                    {application.user?.firstName?.[0] ||
                      application.user?.email?.[0] ||
                      "U"}
                  </span>
                </div>
                <div className="ml-3">
                  <h2 className="text-lg sm:text-2xl font-bold text-white">
                    {application.user?.firstName} {application.user?.lastName}
                  </h2>
                  <p className="text-gray-400 text-xs sm:text-base">
                    {application.user?.email}
                  </p>
                </div>
              </div>
              <div
                className={`px-3 py-1 sm:px-4 sm:py-2 rounded-lg ${getStatusColor(
                  application.status
                )}`}
              >
                <div className="flex items-center space-x-1 sm:space-x-2">
                  {getStatusIcon(application.status)}
                  <span className="text-sm sm:text-base">
                    Current: {application.status}
                  </span>
                </div>
              </div>
            </div>
          </CardLayout>

          {/* Status Update Form */}
          <form onSubmit={handleSubmit}>
            <CardLayout
              variant="dashboard"
              title="Review Decision"
              className="mb-4 sm:mb-6"
            >
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Application Status *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                    {["In Review", "Accepted", "Rejected", "Waitlisted"].map(
                      (status) => (
                        <label
                          key={status}
                          className={`relative flex items-center p-2 sm:p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                            formData.status === status
                              ? getStatusColor(status).replace(
                                  "bg-opacity-20",
                                  "bg-opacity-30"
                                ) + " border-current"
                              : "border-gray-600 hover:border-gray-500"
                          }`}
                        >
                          <input
                            type="radio"
                            name="status"
                            value={status}
                            checked={formData.status === status}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <div className="flex items-center space-x-1 sm:space-x-3">
                            {getStatusIcon(status)}
                            <span className="text-white text-sm sm:text-base font-medium">
                              {status}
                            </span>
                          </div>
                          {formData.status === status && (
                            <div className="absolute top-1 right-1 sm:top-2 sm:right-2">
                              <CheckCircle className="w-4 h-4 text-current" />
                            </div>
                          )}
                        </label>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Admin Notes
                  </label>
                  <div className="relative">
                    <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 absolute left-2 top-2 sm:left-3 sm:top-3" />
                    <textarea
                      name="adminNotes"
                      value={formData.adminNotes}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
                      placeholder="Add notes about your decision (optional)..."
                    />
                  </div>
                </div>
              </div>
            </CardLayout>

            {/* Status Change Impact */}
            <CardLayout
              variant="dashboard"
              title="Status Change Impact"
              className="mb-6"
            >
              <div className="space-y-4">
                {formData.status === "Accepted" && (
                  <div className="p-4 bg-green-500 bg-opacity-20 border border-green-500 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <div>
                        <h4 className="text-green-400 font-medium">
                          Application Accepted
                        </h4>
                        <p className="text-green-300 text-sm mt-1">
                          The applicant will be notified of acceptance and can
                          proceed with next steps.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {formData.status === "Waitlisted" && (
                  <div className="p-4 bg-blue-500 bg-opacity-20 border border-blue-500 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-blue-400 mt-0.5" />
                      <div>
                        <h4 className="text-blue-400 font-medium">
                          Waitlisted
                        </h4>
                        <p className="text-blue-300 text-sm mt-1">
                          The applicant will be notified of their waitlist
                          status and can check back later for updates.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {formData.status === "Rejected" && (
                  <div className="p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <XCircle className="w-5 h-5 text-red-400 mt-0.5" />
                      <div>
                        <h4 className="text-red-400 font-medium">
                          Application Rejected
                        </h4>
                        <p className="text-red-300 text-sm mt-1">
                          The applicant will be notified of rejection. Consider
                          providing feedback in the admin notes.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {formData.status === "In Review" && (
                  <div className="p-4 bg-yellow-500 bg-opacity-20 border border-yellow-500 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <Clock className="w-5 h-5 text-yellow-400 mt-0.5" />
                      <div>
                        <h4 className="text-yellow-400 font-medium">
                          Under Review
                        </h4>
                        <p className="text-yellow-300 text-sm mt-1">
                          The application will remain in the review queue for
                          further evaluation.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardLayout>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row sm:justify-end gap-3 sm:space-x-4">
              <button
                type="button"
                onClick={() => navigate(`/admin/applications/${id}`)}
                className="px-4 py-2 sm:px-6 sm:py-3 text-gray-300 hover:text-white transition-colors text-center"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center px-4 py-2 sm:px-6 sm:py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    Update Status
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

export default ApplicationEdit;
