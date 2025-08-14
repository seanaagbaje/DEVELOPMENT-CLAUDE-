"use client"
import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import {
  Briefcase,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  AlertCircle,
  ArrowLeftCircle,
  FileText,
  Video,
  User,
  Heart,
  Target,
  Star,
  Calendar,
  Eye
} from "lucide-react"
import { getDynamicFormData, getDynamicFormStructure } from "../../services/api"

const ApplicationPage = () => {
  const navigate = useNavigate()
  const { user, token, userId, applicationStatus } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [formStructure, setFormStructure] = useState([]);
  const [formData, setFormData] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [applicationStatusData, setApplicationStatusData] = useState(null);

  useEffect(() => {
    const loadApplicationData = async () => {
      if (!userId || !token) return;
      setIsLoading(true);
      setError(null);
      try {
        const structureResponse = await getDynamicFormStructure(token);
        setFormStructure(structureResponse.steps || []);
        const userData = await getDynamicFormData(userId, token);
        setFormData(userData.formData || {});
        setApplicationStatusData(userData);
        // Check if application is submitted
        setIsSubmitted(userData.status && userData.status !== "Draft" && userData.status !== "Not Started");
      } catch (error) {
        console.error("Error loading application data:", error);
        setError("Failed to load application data");
      } finally {
        setIsLoading(false);
      }
    };
    loadApplicationData();
  }, [userId, token]);

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Calculate accurate completion progress (required questions only)
  const calculateCompletionProgress = () => {
    if (formStructure.length === 0) return 0;
    
    let totalRequired = 0;
    let answeredRequired = 0;
    
    formStructure.forEach(step => {
      if (!step.questions) return;
      
      step.questions.forEach(question => {
        const isOptionalField = question.question?.toLowerCase().includes('social media') || 
                               question.question?.toLowerCase().includes('instagram') ||
                               question.question?.toLowerCase().includes('twitter') ||
                               question.question?.toLowerCase().includes('linkedin') ||
                               question.question?.toLowerCase().includes('facebook') ||
                               question.question?.toLowerCase().includes('tiktok') ||
                               (!question.required && question.type !== 'profile-photo');
        
        if (!isOptionalField) {
          totalRequired++;
          const answer = formData[question._id];
          if (answer && answer.toString().trim() !== '') {
            answeredRequired++;
          }
        }
      });
    });
    
    if (totalRequired === 0) return 100;
    return Math.round((answeredRequired / totalRequired) * 100);
  };

  // Calculate optional questions stats
  const calculateOptionalStats = () => {
    if (formStructure.length === 0) return { answered: 0, total: 0 };
    
    let totalOptional = 0;
    let answeredOptional = 0;
    
    formStructure.forEach(step => {
      if (!step.questions) return;
      
      step.questions.forEach(question => {
        const isOptionalField = question.question?.toLowerCase().includes('social media') || 
                               question.question?.toLowerCase().includes('instagram') ||
                               question.question?.toLowerCase().includes('twitter') ||
                               question.question?.toLowerCase().includes('linkedin') ||
                               question.question?.toLowerCase().includes('facebook') ||
                               question.question?.toLowerCase().includes('tiktok') ||
                               (!question.required && question.type !== 'profile-photo');
        
        if (isOptionalField) {
          totalOptional++;
          const answer = formData[question._id];
          if (answer && answer.toString().trim() !== '') {
            answeredOptional++;
          }
        }
      });
    });
    
    return { answered: answeredOptional, total: totalOptional };
  };

  // Calculate section completion (based on required questions only)
  const calculateSectionCompletion = () => {
    if (formStructure.length === 0) return { completed: 0, total: 0 };
    
    const completedSections = formStructure.filter(step => {
      if (!step.questions || step.questions.length === 0) return false;
      
      // A section is complete if ALL required questions are answered
      const requiredQuestions = step.questions.filter(question => {
        const isOptionalField = question.question?.toLowerCase().includes('social media') || 
                               question.question?.toLowerCase().includes('instagram') ||
                               question.question?.toLowerCase().includes('twitter') ||
                               question.question?.toLowerCase().includes('linkedin') ||
                               question.question?.toLowerCase().includes('facebook') ||
                               question.question?.toLowerCase().includes('tiktok') ||
                               (!question.required && question.type !== 'profile-photo');
        return !isOptionalField;
      });
      
      if (requiredQuestions.length === 0) return true; // Section with no required questions is considered complete
      
      return requiredQuestions.every(question => {
        const answer = formData[question._id];
        return answer && answer.toString().trim() !== '';
      });
    }).length;
    
    return { completed: completedSections, total: formStructure.length };
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "In Review": return <Clock className="w-6 h-6 text-yellow-500" />;
      case "Accepted": return <CheckCircle className="w-6 h-6 text-green-500" />;
      case "Confirmation Email Sent": return <Mail className="w-6 h-6 text-blue-500" />;
      case "Rejected": return <XCircle className="w-6 h-6 text-red-500" />;
      default: return <AlertCircle className="w-6 h-6 text-gray-500" />;
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "In Review": return "text-yellow-500 bg-yellow-500 bg-opacity-20 border-yellow-500";
      case "Accepted": return "text-green-500 bg-green-500 bg-opacity-20 border-green-500";
      case "Confirmation Email Sent": return "text-blue-500 bg-blue-500 bg-opacity-20 border-blue-500";
      case "Rejected": return "text-red-500 bg-red-500 bg-opacity-20 border-red-500";
      default: return "text-gray-500 bg-gray-500 bg-opacity-20 border-gray-500";
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return "Not available"
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const completionProgress = calculateCompletionProgress();
  const sectionCompletion = calculateSectionCompletion();
  const optionalStats = calculateOptionalStats();
  
  // Calculate required questions only
  const totalRequiredQuestions = formStructure.reduce((total, step) => {
    if (!step.questions) return total;
    return total + step.questions.filter(question => {
      const isOptionalField = question.question?.toLowerCase().includes('social media') || 
                             question.question?.toLowerCase().includes('instagram') ||
                             question.question?.toLowerCase().includes('twitter') ||
                             question.question?.toLowerCase().includes('linkedin') ||
                             question.question?.toLowerCase().includes('facebook') ||
                             question.question?.toLowerCase().includes('tiktok') ||
                             (!question.required && question.type !== 'profile-photo');
      return !isOptionalField;
    }).length;
  }, 0);
  
  const answeredRequiredQuestions = formStructure.reduce((total, step) => {
    if (!step.questions) return total;
    return total + step.questions.filter(question => {
      const isOptionalField = question.question?.toLowerCase().includes('social media') || 
                             question.question?.toLowerCase().includes('instagram') ||
                             question.question?.toLowerCase().includes('twitter') ||
                             question.question?.toLowerCase().includes('linkedin') ||
                             question.question?.toLowerCase().includes('facebook') ||
                             question.question?.toLowerCase().includes('tiktok') ||
                             (!question.required && question.type !== 'profile-photo');
      
      if (isOptionalField) return false;
      
      const answer = formData[question._id];
      return answer && answer.toString().trim() !== '';
    }).length;
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden select-none">
      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg"
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 md:hidden">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg"
          alt="Mobile Background"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative z-10 min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Application Status
            </h1>
            <p className="text-gray-300 text-base md:text-lg">
              View your submitted application and current status
            </p>
          </div>

          {/* Application Status Card */}
          <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <Briefcase className="w-6 h-6 mr-3" />
                Current Status
              </h2>
              {getStatusIcon(applicationStatusData?.status || "Not Started")}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <div className={`inline-flex items-center px-4 py-2 rounded-full border ${getStatusColor(applicationStatusData?.status || "Not Started")} mb-4`}>
                  <span className="font-semibold text-lg">
                    {applicationStatusData?.status || "Not Started"}
                  </span>
                </div>
                <p className="text-gray-300 mb-4">
                  {applicationStatusData?.status === "In Review" && "Your application is being reviewed by our team. We'll notify you once a decision has been made."}
                  {applicationStatusData?.status === "Accepted" && "Congratulations! Your application has been accepted. Check your email for next steps."}
                  {applicationStatusData?.status === "Confirmation Email Sent" && "We've sent you a confirmation email with further instructions."}
                  {applicationStatusData?.status === "Rejected" && "Your application has been reviewed. Please check your email for more information."}
                  {(!applicationStatusData?.status || applicationStatusData?.status === "Not Started" || applicationStatusData?.status === "Draft") && "Your application status will appear here once submitted."}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-gray-300">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span className="text-sm">
                    Submitted: {applicationStatusData?.submittedAt ? formatDate(applicationStatusData.submittedAt) : "Not submitted yet"}
                  </span>
                </div>
                <div className="flex items-center text-gray-300">
                  <User className="w-4 h-4 mr-2" />
                  <span className="text-sm">
                    Applicant: {user?.firstName || "Unknown"} {user?.lastName || "User"}
                  </span>
                </div>
                <div className="flex items-center text-gray-300">
                  <Mail className="w-4 h-4 mr-2" />
                  <span className="text-sm">
                    Contact: {user?.email || "No email provided"}
                  </span>
                </div>
                {applicationStatusData?.reviewedAt && (
                  <div className="flex items-center text-gray-300">
                    <Eye className="w-4 h-4 mr-2" />
                    <span className="text-sm">
                      Last reviewed: {formatDate(applicationStatusData.reviewedAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Application Progress */}
          {formStructure.length > 0 && (
            <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <FileText className="w-6 h-6 mr-3" />
                Application Progress
              </h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-white font-semibold mb-2">Required Completion Progress</h3>
                  <div className="bg-gray-700 bg-opacity-30 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-300 text-sm">Overall Progress</span>
                      <span className={`text-sm font-semibold ${completionProgress === 100 ? 'text-green-400' : 'text-yellow-400'}`}>
                        {completionProgress}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${completionProgress === 100 ? 'bg-green-500' : 'bg-yellow-500'}`}
                        style={{ width: `${completionProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-gray-400 text-xs mt-2">
                      All questions are required for submission
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-white font-semibold mb-2">Required Questions</h3>
                  <div className="bg-gray-700 bg-opacity-30 rounded-lg p-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${answeredRequiredQuestions === totalRequiredQuestions ? 'text-green-400' : 'text-yellow-400'}`}>
                        {answeredRequiredQuestions}
                      </div>
                      <div className="text-gray-300 text-sm">
                        of {totalRequiredQuestions} required
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-white font-semibold mb-2">Sections Completed</h3>
                  <div className="bg-gray-700 bg-opacity-30 rounded-lg p-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${sectionCompletion.completed === sectionCompletion.total ? 'text-green-400' : 'text-yellow-400'}`}>
                        {sectionCompletion.completed}
                      </div>
                      <div className="text-gray-300 text-sm">
                        of {sectionCompletion.total} sections
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional Questions Summary */}
              {optionalStats.total > 0 && (
                <div className="mt-6 bg-gray-700 bg-opacity-20 rounded-lg p-4 border border-gray-600">
                  <h3 className="text-white font-semibold mb-2 flex items-center">
                    <span className="mr-2">📝</span>
                    Optional Questions
                  </h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 text-sm">
                        You have answered {optionalStats.answered} out of {optionalStats.total} optional questions
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        Optional questions (like social media) don't affect completion status
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      optionalStats.answered === optionalStats.total 
                        ? 'bg-green-500 bg-opacity-20 text-green-400' 
                        : 'bg-blue-500 bg-opacity-20 text-blue-400'
                    }`}>
                      {optionalStats.answered === optionalStats.total ? 'All Optional Complete' : 'Some Optional Skipped'}
                    </div>
                  </div>
                </div>
              )}

              {!isSubmitted && (
                <div className="mt-6 text-center">
                  <button
                    onClick={() => navigate('/application/1')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {completionProgress === 0 ? 'Start Application' : 'Continue Application'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Video Submission */}
          {formStructure.some(step => step.questions && step.questions.some(q => q.type === "video" && formData[q._id])) && (
            <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Video className="w-6 h-6 mr-3" />
                Video Submission
              </h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 mb-2">
                    You have submitted a video as part of your application.
                  </p>
                  <p className="text-gray-400 text-sm">
                    Video submissions are reviewed as part of the application process.
                  </p>
                </div>
                <div className="flex items-center text-green-400">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  <span>Submitted</span>
                </div>
              </div>
            </div>
          )}

          {/* Application Summary */}
          {isSubmitted && formStructure.length > 0 && (
            <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <CheckCircle className="w-6 h-6 mr-3" />
                Application Summary
              </h2>
              <div className="text-center">
                <div className="inline-flex items-center px-6 py-3 bg-green-500 bg-opacity-20 border border-green-500 rounded-full mb-4">
                  <CheckCircle className="w-5 h-5 text-green-400 mr-2" />
                  <span className="text-green-400 font-semibold">Application Submitted</span>
                </div>
                <p className="text-gray-300 mb-4">
                  Your application has been successfully submitted with all {totalRequiredQuestions} required questions answered.
                  {optionalStats.total > 0 && optionalStats.answered < optionalStats.total && (
                    <span className="block mt-2 text-gray-400 text-sm">
                       {optionalStats.total - optionalStats.answered} optional questions were not answered
                    </span>
                  )}
                </p>
                <p className="text-gray-400 text-sm">
                  You will receive updates about your application status via email.
                </p>
              </div>
            </div>
          )}

          {/* No Data Message */}
          {formStructure.length === 0 && (
            <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 text-center">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Application Data Found</h3>
              <p className="text-gray-400 mb-4">
                You haven't started your application yet or no form structure is available.
              </p>
              <button
                onClick={() => navigate('/application/1')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Start Application
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ApplicationPage