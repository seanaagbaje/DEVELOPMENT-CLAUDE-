"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import {
  FileText,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Users,
  DollarSign,
  LogOut,
} from "lucide-react";
import { DashboardLayout, CardLayout } from "../Layout";
import {
  getAllApplications,
  deleteApplication,
  updateApplicationStatus,
} from "../../services/adminApi";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";

const SupportAppManagement = () => {
  const navigate = useNavigate();
  const { token } = useAdminAuth();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  useEffect(() => {
    fetchApplications();
  }, [token]);

  useEffect(() => {
    filterApplications();
  }, [applications, searchTerm, statusFilter, planFilter]);


    const { logout } = useAdminAuth();


  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await getAllApplications(token);
      setApplications(data);
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = [...applications];

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((app) => app.status === statusFilter);
    }

    // Payment plan filter
    if (planFilter !== "all") {
      filtered = filtered.filter(
        (app) => app.user?.selectedPaymentPlan === planFilter
      );
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.user?.firstName?.toLowerCase().includes(searchLower) ||
          app.user?.lastName?.toLowerCase().includes(searchLower) ||
          app.user?.email?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredApplications(filtered);
  };

  const handleDeleteApplication = async (applicationId) => {
    try {
      await deleteApplication(applicationId, token);
      setApplications(applications.filter((app) => app._id !== applicationId));
      toast.success("Application deleted successfully");
      setShowDeleteModal(false);
      setApplicationToDelete(null);
    } catch (error) {
      toast.error("Failed to delete application");
      console.error("Error deleting application:", error);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      await updateApplicationStatus(
        selectedApplication._id,
        newStatus,
        token,
        adminNotes
      );

      setApplications(
        applications.map((app) =>
          app._id === selectedApplication._id
            ? { ...app, status: newStatus, adminNotes }
            : app
        )
      );

      toast.success("Application status updated successfully");
      setShowStatusModal(false);
      setSelectedApplication(null);
      setNewStatus("");
      setAdminNotes("");
    } catch (error) {
      toast.error("Failed to update application status");
      console.error("Error updating status:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      Draft: {
        bg: "bg-gray-900",
        text: "text-gray-400",
        border: "border-gray-700",
        icon: AlertCircle,
      },
      "In Review": {
        bg: "bg-yellow-900/20",
        text: "text-yellow-400",
        border: "border-yellow-500/30",
        icon: Clock,
      },
      Accepted: {
        bg: "bg-green-900/20",
        text: "text-green-400",
        border: "border-green-500/30",
        icon: CheckCircle,
      },
      Rejected: {
        bg: "bg-red-900/20",
        text: "text-red-400",
        border: "border-red-500/30",
        icon: XCircle,
      },
      Waitlisted: {
        bg: "bg-blue-900/20",
        text: "text-blue-400",
        border: "border-blue-500/30",
        icon: AlertCircle,
      },
    };

    const config = statusConfig[status] || statusConfig["Draft"];
    const Icon = config.icon;

    return (
      <div
        className={`inline-flex items-center px-3 py-1.5 rounded-lg border ${config.bg} ${config.border} ${config.text} text-xs font-medium whitespace-nowrap`}
      >
        <Icon className="w-3.5 h-3.5 mr-1.5" />
        <span>{status}</span>
      </div>
    );
  };

  const getPlanDisplay = (plan) => {
    switch (plan) {
      case "onetime":
        return (
          <div className="inline-flex items-center px-3 py-1.5 bg-green-900/20 border border-green-500/30 text-green-400 rounded-lg text-xs font-medium">
            <DollarSign className="w-3.5 h-3.5 mr-1" />
            One-Time
          </div>
        );
      case "plan":
        return (
          <div className="inline-flex items-center px-3 py-1.5 bg-indigo-900/20 border border-indigo-500/30 text-indigo-400 rounded-lg text-xs font-medium">
            <Calendar className="w-3.5 h-3.5 mr-1" />
            Installment
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center px-3 py-1.5 bg-gray-900 border border-gray-700 text-gray-500 rounded-lg text-xs font-medium italic">
            <AlertCircle className="w-3.5 h-3.5 mr-1" />
            Not Selected
          </div>
        );
    }
  };

  // Stats calculation
  const stats = {
    total: applications.length,
    inReview: applications.filter((app) => app.status === "In Review").length,
    accepted: applications.filter((app) => app.status === "Accepted").length,
    rejected: applications.filter((app) => app.status === "Rejected").length,
    oneTime: applications.filter(
      (app) => app.user?.selectedPaymentPlan === "onetime"
    ).length,
    installment: applications.filter(
      (app) => app.user?.selectedPaymentPlan === "plan"
    ).length,
  };

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-xl">
            <FileText className="w-9 h-9 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Applications</h2>
            <p className="text-blue-400">Manage student applications</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <div className="h-px bg-gray-700 my-4"></div>

        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">
          Status Filters
        </div>

        <button
          onClick={() => setStatusFilter("all")}
          className={`flex items-center p-3 rounded-xl transition-all text-white w-full group ${
            statusFilter === "all"
              ? "bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg"
              : "bg-gray-800/30 hover:bg-gray-800/50"
          }`}
        >
          <Users className="w-5 h-5 mr-3" />
          <span className="font-medium">All Applications</span>
          <span className="ml-auto bg-black/20 px-2.5 py-1 rounded-lg text-xs font-semibold">
            {stats.total}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter("In Review")}
          className={`flex items-center p-3 rounded-xl transition-all text-white w-full ${
            statusFilter === "In Review"
              ? "bg-gradient-to-r from-yellow-600 to-yellow-700 shadow-lg"
              : "bg-gray-800/30 hover:bg-gray-800/50"
          }`}
        >
          <Clock className="w-5 h-5 mr-3" />
          <span className="font-medium">In Review</span>
          <span className="ml-auto bg-black/20 px-2.5 py-1 rounded-lg text-xs font-semibold">
            {stats.inReview}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter("Accepted")}
          className={`flex items-center p-3 rounded-xl transition-all text-white w-full ${
            statusFilter === "Accepted"
              ? "bg-gradient-to-r from-green-600 to-green-700 shadow-lg"
              : "bg-gray-800/30 hover:bg-gray-800/50"
          }`}
        >
          <CheckCircle className="w-5 h-5 mr-3" />
          <span className="font-medium">Accepted</span>
          <span className="ml-auto bg-black/20 px-2.5 py-1 rounded-lg text-xs font-semibold">
            {stats.accepted}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter("Rejected")}
          className={`flex items-center p-3 rounded-xl transition-all text-white w-full ${
            statusFilter === "Rejected"
              ? "bg-gradient-to-r from-red-600 to-red-700 shadow-lg"
              : "bg-gray-800/30 hover:bg-gray-800/50"
          }`}
        >
          <XCircle className="w-5 h-5 mr-3" />
          <span className="font-medium">Rejected</span>
          <span className="ml-auto bg-black/20 px-2.5 py-1 rounded-lg text-xs font-semibold">
            {stats.rejected}
          </span>
        </button>

        <div className="h-px bg-gray-700 my-4"></div>

        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">
          Payment Plans
        </div>

        <div className="bg-gray-800/30 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-green-400">One-Time</span>
            <span className="text-white font-semibold">{stats.oneTime}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-indigo-400">Installment</span>
            <span className="text-white font-semibold">
              {stats.installment}
            </span>
          </div>
        </div>
        <div>
          <button
            onClick={logout}
            className="flex items-center p-3 rounded-lg bg-red-600 bg-opacity-50 text-white w-full mt-4"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </nav>
    </>
  );

  if (loading) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading applications...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Applications Management
            </h1>
            <p className="text-gray-400 text-base md:text-lg">
              Review and manage student applications
            </p>
          </div>

          {/* Search and Filters */}
          <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-gray-700/50 p-4 md:p-6 mb-6 shadow-xl">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="all">All Status</option>
                  <option value="Draft">Draft</option>
                  <option value="In Review">In Review</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Waitlisted">Waitlisted</option>
                </select>
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="all">All Plans</option>
                  <option value="onetime">One-Time</option>
                  <option value="plan">Installment</option>
                  <option value="not_selected">Not Selected</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-400">
                Showing{" "}
                <span className="text-white font-semibold">
                  {filteredApplications.length}
                </span>{" "}
                of{" "}
                <span className="text-white font-semibold">
                  {applications.length}
                </span>{" "}
                applications
              </p>
              <button
                onClick={fetchApplications}
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-gray-700/50 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900/50 border-b border-gray-700">
                    <th className="text-left py-4 px-4 md:px-6 text-gray-400 font-semibold text-xs uppercase tracking-wider">
                      Applicant
                    </th>
                    <th className="text-left py-4 px-4 md:px-6 text-gray-400 font-semibold text-xs uppercase tracking-wider hidden sm:table-cell">
                      Payment Plan
                    </th>
                    <th className="text-left py-4 px-4 md:px-6 text-gray-400 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell">
                      Contact
                    </th>
                    <th className="text-left py-4 px-4 md:px-6 text-gray-400 font-semibold text-xs uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left py-4 px-4 md:px-6 text-gray-400 font-semibold text-xs uppercase tracking-wider hidden md:table-cell">
                      Submitted
                    </th>
                    <th className="text-center py-4 px-4 md:px-6 text-gray-400 font-semibold text-xs uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {filteredApplications.map((application) => (
                    <tr
                      key={application._id}
                      className="hover:bg-gray-700/20 transition-colors"
                    >
                      <td className="py-4 px-4 md:px-6">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-sm md:text-base">
                              {application.user?.firstName?.[0]?.toUpperCase() ||
                                "?"}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-white font-semibold text-sm md:text-base truncate">
                              {application.user?.firstName || "Unknown"}{" "}
                              {application.user?.lastName || "User"}
                            </p>
                            <p className="text-gray-400 text-xs md:text-sm truncate md:hidden">
                              {application.user?.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 md:px-6 hidden sm:table-cell">
                        {getPlanDisplay(application.user?.selectedPaymentPlan)}
                      </td>

                      <td className="py-4 px-4 md:px-6 hidden lg:table-cell">
                        <div className="space-y-1.5">
                          <div className="flex items-center text-gray-300 text-sm">
                            <Phone className="w-4 h-4 mr-2 text-gray-500" />
                            <span className="truncate">
                              {application.user?.phone || "No phone"}
                            </span>
                          </div>
                          <div className="flex items-center text-gray-300 text-sm">
                            <Mail className="w-4 h-4 mr-2 text-gray-500" />
                            <span className="truncate">
                              {application.user?.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 md:px-6">
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setNewStatus(application.status);
                            setShowStatusModal(true);
                          }}
                          className="hover:scale-105 transition-transform"
                        >
                          {getStatusBadge(application.status)}
                        </button>
                      </td>

                      <td className="py-4 px-4 md:px-6 hidden md:table-cell">
                        <div className="flex items-center text-gray-300 text-sm">
                          <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                          <span>
                            {application.submittedAt
                              ? new Date(
                                  application.submittedAt
                                ).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Not submitted"}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 md:px-6">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() =>
                              navigate(`/admin/applications/${application._id}`)
                            }
                            className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-all hover:scale-110"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredApplications.length === 0 && (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-900 rounded-full mb-4">
                    <FileText className="w-10 h-10 text-gray-600" />
                  </div>
                  <p className="text-gray-400 text-lg font-medium mb-2">
                    No applications found
                  </p>
                  <p className="text-gray-500 text-sm">
                    {searchTerm ||
                    statusFilter !== "all" ||
                    planFilter !== "all"
                      ? "Try adjusting your filters"
                      : "No applications have been submitted yet"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && selectedApplication && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-6">
              Update Application Status
            </h3>
            <div className="mb-4">
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Applicant
              </label>
              <p className="text-white">
                {selectedapplication.user?.firstName}{" "}
                {selectedapplication.user?.lastName}
              </p>
            </div>
            <div className="mb-4">
              <label className="block text-gray-300 text-sm font-medium mb-2">
                New Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              >
                <option value="Draft">Draft</option>
                <option value="In Review">In Review</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
                <option value="Waitlisted">Waitlisted</option>
              </select>
            </div>
            <div className="mb-6">
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Admin Notes (Optional)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                placeholder="Add any notes about this status change..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowStatusModal(false);
                  setSelectedApplication(null);
                  setNewStatus("");
                  setAdminNotes("");
                }}
                className="px-5 py-2.5 text-gray-300 hover:text-white transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow-lg"
              >
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && applicationToDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete the application from{" "}
              <span className="font-semibold text-white">
                {applicationToDelete.user?.firstName}{" "}
                {applicationToDelete.userId?.lastName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setApplicationToDelete(null);
                }}
                className="px-5 py-2.5 text-gray-300 hover:text-white transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteApplication(applicationToDelete._id)}
                className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 transition-all font-medium shadow-lg"
              >
                Delete Application
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SupportAppManagement;
