"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import {
  FileText,
  Edit,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  Download,
  Eye,
  Video,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
  Hourglass,
} from "lucide-react";
import { DashboardLayout, CardLayout } from "../Layout";
import {
  getApplicationById,
  getDynamicFormStructure,
  deleteApplication,
} from "../../services/adminApi";
import { toast } from "react-toastify";

const ApplicationView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { token, admin } = useAdminAuth();
  const [application, setApplication] = useState(null);
  const [formStructure, setFormStructure] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openSteps, setOpenSteps] = useState({});
  const [allStepsOpen, setAllStepsOpen] = useState(false);

  useEffect(() => {
    if (id && token) {
      fetchApplicationData();
    }
  }, [id, token]);

  const fetchApplicationData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch both application data and form structure
      const [applicationData, formData] = await Promise.all([
        getApplicationById(id, token),
        getDynamicFormStructure(token),
      ]);

      setApplication(applicationData);
      setFormStructure(formData.steps || []);

      // Initialize open steps with first step open
      const initialOpenSteps = {};
      if (formData.steps && formData.steps.length > 0) {
        formData.steps.forEach((step, index) => {
          initialOpenSteps[step._id] = index === 0;
        });
        setOpenSteps(initialOpenSteps);
      }
    } catch (error) {
      console.error("Error fetching application:", error);
      setError("Failed to fetch application details");
      toast.error("Failed to fetch application details");
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address || typeof address !== "object") {
      return "Not provided";
    }
    const parts = [
      address.street,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ];
    return parts.filter(Boolean).join(", ") || "Not provided";
  };

  // Add delete function
  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this application? This action cannot be undone."
      )
    ) {
      try {
        await deleteApplication(id, token);
        toast.success("Application deleted successfully");
        navigate("/admin/applications");
      } catch (error) {
        toast.error("Failed to delete application");
        console.error("Delete error:", error);
      }
    }
  };

  const toggleStep = (stepId) => {
    setOpenSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const toggleAllSteps = () => {
    const newState = !allStepsOpen;
    setAllStepsOpen(newState);

    const updatedOpenSteps = {};
    formStructure.forEach((step) => {
      updatedOpenSteps[step._id] = newState;
    });
    setOpenSteps(updatedOpenSteps);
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

  const renderQuestionAnswer = (question, answer) => {
    if (!answer && answer !== 0 && answer !== false) {
      return <div className="text-gray-400 italic">No answer provided</div>;
    }

    switch (question.type) {
      case "video":
        return (
          <div className="space-y-3">
            <video
              src={answer}
              controls
              className="w-full max-w-md rounded-lg border border-gray-600"
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>
            <a
              href={answer}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline text-sm"
            >
              Open video in new tab
            </a>
          </div>
        );

      case "radio":
      case "checkbox":
        if (Array.isArray(answer)) {
          return (
            <div className="space-y-1">
              {answer.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span className="text-white">{item}</span>
                </div>
              ))}
            </div>
          );
        } else {
          return (
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-white">{answer}</span>
            </div>
          );
        }

      case "file": // Assuming 'file' is for images
        return (
          <a href={answer} target="_blank" rel="noopener noreferrer">
            <img
              src={answer}
              alt="Uploaded file"
              className="max-w-xs rounded-lg border border-gray-600"
            />
          </a>
        );

      default:
        return (
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-white whitespace-pre-wrap">{answer}</p>
          </div>
        );
    }
  };

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mr-4">
            <FileText className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Application</h2>
            <p className="text-green-400">Review submission</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() =>  admin.role==="support" ? navigate("/admin/support/applications") : navigate("/admin/dashboard")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <ArrowLeft className="w-5 h-5 mr-3" />
          <span>Back to Applications</span>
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
                onClick={fetchApplicationData}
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
          {/* Header with delete button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-8 gap-3">
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold text-white mb-1 sm:mb-2">
                Application Review
              </h1>
              <p className="text-gray-300 text-sm sm:text-lg">
                {application.user?.firstName} {application.user?.lastName}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:space-x-3">
              <button
                onClick={() =>
                  navigate(`/admin/applications/${application._id}/edit`)
                }
                className="flex items-center justify-center px-3 sm:px-6 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
              >
                <Edit className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                Update Status
              </button>
              {admin.role !== "support" && (
                <button
                  onClick={handleDelete}
                  className="flex items-center justify-center px-3 sm:px-6 py-2 sm:py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm sm:text-base"
                >
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Application Status Card */}
          <CardLayout variant="dashboard" className="mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2 sm:space-x-4">
                <div className="w-10 h-10 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm sm:text-xl">
                    {application.user?.firstName?.[0] ||
                      application.user?.email?.[0] ||
                      "U"}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-2xl font-bold text-white">
                    {application.user?.firstName} {application.user?.lastName}
                  </h2>
                  <p className="text-gray-400 text-xs sm:text-base">
                    {application.user?.email}
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right">
                <div
                  className={`inline-flex items-center space-x-1 sm:space-x-2 px-3 py-1 sm:px-4 sm:py-2 rounded-lg ${getStatusColor(
                    application.status
                  )}`}
                >
                  {getStatusIcon(application.status)}
                  <span className="font-medium text-sm sm:text-base">
                    {application.status}
                  </span>
                </div>
                <p className="text-gray-400 text-xs sm:text-sm mt-1 sm:mt-2">
                  Submitted{" "}
                  {new Date(application.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardLayout>

          {/* Applicant Information */}
          <CardLayout
            variant="dashboard"
            title="Applicant Information"
            className="mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Full Name
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white">
                  {application.user?.firstName} {application.user?.lastName}
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Email
                </label>
                <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white flex items-center">
                  <Mail className="w-4 h-4 mr-2 text-blue-400" />
                  {application.user?.email}
                </div>
              </div>
              {application.user?.phone && (
                <div>
                  <label className="block text-gray-400 text-sm font-medium mb-2">
                    Phone
                  </label>
                  <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white flex items-center">
                    <Phone className="w-4 h-4 mr-2 text-green-400" />
                    {application.user.phone}
                  </div>
                </div>
              )}
              {application.user?.address && (
                <div>
                  <label className="block text-gray-400 text-sm font-medium mb-2">
                    Address
                  </label>
                  <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 text-white flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-red-400" />
                    {formatAddress(application.user.address)}
                  </div>
                </div>
              )}
            </div>
          </CardLayout>

          {/* Enhanced Dynamic Application Form Steps with Accordion */}
          {formStructure.length > 0 && application.dynamicFormData && (
            <CardLayout
              variant="dashboard"
              title="Application Form Responses"
              className="mb-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">Form Responses</h2>
                <button
                  onClick={toggleAllSteps}
                  className="text-sm text-blue-400 hover:text-blue-300 flex items-center"
                >
                  {allStepsOpen ? "Collapse All" : "Expand All"}
                  {allStepsOpen ? (
                    <ChevronUp className="w-4 h-4 ml-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 ml-1" />
                  )}
                </button>
              </div>

              <div className="space-y-4">
                {formStructure.map((step, stepIndex) => {
                  const stepQuestions = step.questions || [];
                  const stepHasAnswers = stepQuestions.some(
                    (q) =>
                      application.dynamicFormData[q._id] !== undefined &&
                      application.dynamicFormData[q._id] !== null &&
                      application.dynamicFormData[q._id] !== ""
                  );

                  const isStepOpen = openSteps[step._id] || false;

                  return (
                    <div
                      key={step._id}
                      className="border border-gray-600 rounded-lg overflow-hidden transition-all duration-300"
                    >
                      <div
                        className="flex items-center justify-between p-5 bg-gray-700 bg-opacity-30 cursor-pointer hover:bg-opacity-40 transition-colors"
                        onClick={() => toggleStep(step._id)}
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            {stepIndex + 1}
                          </div>
                          <div className="text-left">
                            {" "}
                            {/* Added text-left */}
                            <h3 className="text-lg font-semibold text-white">
                              {step.title}
                            </h3>
                            {step.description && (
                              <p className="text-gray-400 text-sm mt-1">
                                {step.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div
                            className={`px-3 py-1 rounded-full text-sm ${
                              stepHasAnswers
                                ? "bg-green-500 bg-opacity-20 text-green-400"
                                : "bg-red-500 bg-opacity-20 text-red-400"
                            }`}
                          >
                            {stepHasAnswers ? "Answered" : "Not Answered"}
                          </div>

                          <button className="text-gray-400 hover:text-white transition-colors">
                            {isStepOpen ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isStepOpen && (
                        <div className="p-5 bg-gray-800 bg-opacity-20">
                          <div className="space-y-5">
                            {stepQuestions.map((question, questionIndex) => {
                              const answer =
                                application.dynamicFormData[question._id];
                              const hasAnswer =
                                answer !== undefined &&
                                answer !== null &&
                                answer !== "";

                              return (
                                <div
                                  key={question._id}
                                  className="bg-gray-700 bg-opacity-30 rounded-lg p-5"
                                >
                                  <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1 text-left">
                                      {" "}
                                      {/* Added text-left */}
                                      <div className="flex items-center space-x-2 mb-2">
                                        <span className="text-blue-400 font-medium text-sm">
                                          Question {questionIndex + 1}
                                        </span>
                                        {question.required && (
                                          <span className="text-red-400 text-xs px-2 py-1 bg-red-500 bg-opacity-10 rounded">
                                            Required
                                          </span>
                                        )}
                                        <span className="text-gray-500 text-xs px-2 py-1 bg-gray-700 rounded capitalize">
                                          {question.type}
                                        </span>
                                      </div>
                                      <h4 className="text-white font-medium">
                                        {question.question}
                                      </h4>
                                    </div>
                                    <div
                                      className={`px-3 py-1 rounded text-xs ${
                                        hasAnswer
                                          ? "bg-green-500 bg-opacity-20 text-green-400"
                                          : "bg-red-500 bg-opacity-20 text-red-400"
                                      }`}
                                    >
                                      {hasAnswer ? "Answered" : "Not answered"}
                                    </div>
                                  </div>

                                  <div className="mt-4">
                                    <label className="block text-gray-400 text-sm font-medium mb-2">
                                      Answer:
                                    </label>
                                    {renderQuestionAnswer(question, answer)}
                                  </div>

                                  {/* Show options for radio/checkbox questions */}
                                  {(question.type === "radio" ||
                                    question.type === "checkbox") &&
                                    question.options && (
                                      <div className="mt-5 pt-4 border-t border-gray-600 text-left">
                                        {" "}
                                        {/* Added text-left */}
                                        <label className="block text-gray-400 text-sm font-medium mb-2">
                                          Available Options:
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                          {question.options.map(
                                            (option, optIndex) => (
                                              <span
                                                key={optIndex}
                                                className="px-3 py-1.5 bg-gray-600 bg-opacity-50 text-gray-300 rounded text-sm"
                                              >
                                                {option}
                                              </span>
                                            )
                                          )}
                                        </div>
                                      </div>
                                    )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardLayout>
          )}

          {/* Admin Notes */}
          {application.adminNotes && (
            <CardLayout
              variant="dashboard"
              title="Admin Notes"
              className="mb-6"
            >
              <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <MessageSquare className="w-5 h-5 text-purple-400 mt-1" />
                  <div className="flex-1">
                    <p className="text-white whitespace-pre-wrap">
                      {application.adminNotes}
                    </p>
                    {application.reviewedAt && (
                      <p className="text-gray-400 text-sm mt-2">
                        Last updated:{" "}
                        {new Date(application.reviewedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardLayout>
          )}

          {/* Timeline */}
          <CardLayout variant="dashboard" title="Application Timeline">
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium">
                    Application Submitted
                  </p>
                  <p className="text-gray-400 text-sm">
                    {new Date(application.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {application.reviewedAt && (
                <div className="flex items-center space-x-4 p-4 bg-gray-700 bg-opacity-30 rounded-lg">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      application.status === "Accepted"
                        ? "bg-green-500"
                        : application.status === "Rejected"
                        ? "bg-red-500"
                        : "bg-yellow-500"
                    }`}
                  >
                    {getStatusIcon(application.status)}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium">
                      Status Updated to {application.status}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {new Date(application.reviewedAt).toLocaleString()}
                    </p>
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

export default ApplicationView;
