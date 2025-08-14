"use client"

import React, { useState, useRef, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { ArrowLeftCircle } from "lucide-react"
import { createApplicationIfNeeded, getDynamicFormStructure, saveDynamicFormData, getDynamicFormData, submitApplication, markApplicationCompleted } from "../services/api";
import ProgressBar from "./ProgressBar"
import SaveAndExitButton from "./globalComponents/SaveAndExitButton"
import VideoRecorder from "./globalComponents/VideoRecorder"
import ReviewSubmission from "./globalComponents/ReviewSubmission"
import ImageUploader from "./globalComponents/ImageUploader"
import ProfilePhotoUploader from "./globalComponents/ProfilePhotoUploader";
import { toast } from "react-toastify";

const ApplicationForm = () => {
  const navigate = useNavigate()
  const { step } = useParams()
  const currentStep = parseInt(step) || 1
  const { token, userId, setIsApplicationCompleted, setApplicationStatus, user } = useAuth();

  // Form structure and data
  const [formStructure, setFormStructure] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [apiLoading, setApiLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [applicationId, setApplicationId] = useState(null);

  // Fetch form structure and user data
  useEffect(() => {
    const fetchData = async () => {
      if (!token || !userId) return;
      setLoading(true);
      try {
        // --- ENSURE APPLICATION AND GET ID ---
        const app = await createApplicationIfNeeded(userId, token);
        setApplicationId(app.applicationId);

        const { steps } = await getDynamicFormStructure(token);
        setFormStructure(steps);
        const userData = await getDynamicFormData(userId, token);
        
        // Auto-fill profile data if user info exists
        const initialFormData = userData.formData || {};
        if (user?.firstName && user?.lastName) {
          // Find profile-related questions and auto-fill them
          steps.forEach(step => {
            step.questions.forEach(question => {
              if (question.type === 'profile-photo' || question.question?.toLowerCase().includes('name')) {
                if (question.question?.toLowerCase().includes('first') || question.question?.toLowerCase().includes('name')) {
                  if (!initialFormData[question._id]) {
                    initialFormData[question._id] = `${user.firstName} ${user.lastName}`;
                  }
                }
              }
            });
          });
        }
        
        setFormData(initialFormData);
      } catch (error) {
        toast.error("Failed to load form");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, userId, user]);

  useEffect(() => {
    if (!loading && formStructure.length > 0) {
      if (currentStep > formStructure.length + 1) { // +1 for review step
        navigate(`/application/1`);
      }
    }
  }, [currentStep, formStructure, loading, navigate]);

  // Scroll to top when component mounts or step changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentStep, showReview]);

  const calculateProgress = () => {
    if (formStructure.length === 0) return 0;
    if (showReview || currentStep > formStructure.length) return 100;
    return 75 + (currentStep - 1) * (25 / formStructure.length);
  };

  // File handling functions
  const handleFileChange = (e, questionId) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        handleInputChange(questionId, reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeFile = (questionId) => {
    handleInputChange(questionId, "")
  }

  // Enhanced validation function
  const validateField = (value, question) => {
    // Check if question is optional (social media fields)
    const isOptionalField = question.question?.toLowerCase().includes('social media') || 
                           question.question?.toLowerCase().includes('instagram') ||
                           question.question?.toLowerCase().includes('twitter') ||
                           question.question?.toLowerCase().includes('linkedin') ||
                           question.question?.toLowerCase().includes('facebook') ||
                           question.question?.toLowerCase().includes('tiktok') ||
                           (!question.required && question.type !== 'profile-photo');

    // Skip validation for optional fields
    if (isOptionalField) {
      return null;
    }

    if (question.required !== false) { // Default to required unless explicitly set to false
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return `Response is required`;
      }

      if (question.type === 'textarea' && value.length < 10) {
        return `Response is too short to be valid for submission`;
      }

      if (question.type === 'text' && value.length < 2) {
        return `Response is too short to be valid for submission`;
      }
    }

    return null;
  };

  // Calculate completion statistics
  const calculateCompletionStats = () => {
    if (formStructure.length === 0) return { required: 0, optional: 0, totalRequired: 0, totalOptional: 0 };
    
    let requiredAnswered = 0;
    let optionalAnswered = 0;
    let totalRequired = 0;
    let totalOptional = 0;
    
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
        
        const hasAnswer = formData[question._id] && formData[question._id].toString().trim() !== '';
        
        if (isOptionalField) {
          totalOptional++;
          if (hasAnswer) optionalAnswered++;
        } else {
          totalRequired++;
          if (hasAnswer) requiredAnswered++;
        }
      });
    });
    
    return { 
      required: requiredAnswered, 
      optional: optionalAnswered, 
      totalRequired, 
      totalOptional 
    };
  };

  const validateCurrentStep = () => {
    if (!formStructure[currentStep - 1]) return {};

    const currentStepData = formStructure[currentStep - 1];
    const errors = {};

    currentStepData.questions.forEach(question => {
      const questionId = question._id;
      const value = formData[questionId];
      
      // For profile-related questions, auto-fill name if empty and mark as required
      if (question.type === 'profile-photo' || question.question?.toLowerCase().includes('name')) {
        if (question.question?.toLowerCase().includes('first') || question.question?.toLowerCase().includes('name')) {
          if (!value && user?.firstName && user?.lastName) {
            handleInputChange(questionId, `${user.firstName} ${user.lastName}`);
            return; // Skip validation as we just filled it
          }
          // Make name field required
          if (!value || value.trim() === '') {
            errors[questionId] = 'Name is required';
            return;
          }
        }
      }
      
      const error = validateField(value, question);
      if (error) {
        errors[questionId] = error;
      }
    });

    return errors;
  };

  const handleNext = async () => {
    // Clear previous errors
    setValidationErrors({});

    // Validate current step
    const errors = validateCurrentStep();

    // If there are errors, display them and prevent navigation
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      toast.error("❌ Please fix the highlighted errors before proceeding.", {
        position: "top-center",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          color: 'white',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 10px 25px rgba(239, 68, 68, 0.3)',
        }
      });
      return;
    }

    if (!token) {
      toast.error("🔒 Session expired. Please log in again.", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          color: 'white',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 10px 25px rgba(245, 158, 11, 0.3)',
        }
      });
      navigate("/auth");
      return;
    }

    try {
      setIsSubmitting(true);
      setApiLoading(true);

      // Save current form data
      await saveDynamicFormData(userId, formData, token);

      if (currentStep === formStructure.length) {
        // Go to review step
        setShowReview(true);
      } else {
        const currentStepData = formStructure[currentStep - 1];
        toast.success(`✅ ${currentStepData.title} completed successfully!`, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          style: {
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px rgba(16, 185, 129, 0.3)',
          }
        });
        navigate(`/application/${currentStep + 1}`);
      }
    } catch (error) {
      // Handle application incomplete error specifically
      if (error.message.includes("Application is not complete")) {
        toast.error("⚠️ Please complete all required questions before submitting", {
          position: "top-center",
          autoClose: 4000,
          style: {
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: 'white',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px rgba(245, 158, 11, 0.3)',
          }
        });
      } else if (error.status === 401) {
        toast.error("🔒 Session expired. Please log in again.", {
          position: "top-center",
          autoClose: 5000,
          style: {
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: 'white',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px rgba(245, 158, 11, 0.3)',
          }
        });
        navigate("/auth");
      } else {
        toast.error(`❌ ${error.message || "Failed to save section"}`, {
          position: "top-right",
          autoClose: 4000,
          style: {
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px rgba(239, 68, 68, 0.3)',
          }
        });
      }
    } finally {
      setIsSubmitting(false);
      setApiLoading(false);
    }
  };

  const handleSubmitApplication = async (consentData) => {
    try {
      setIsSubmitting(true);

      // Save consent data with form data
      const finalFormData = {
        ...formData,
        _consentEssential: consentData.essential,
        _consentMarketing: consentData.marketing,
        _submittedAt: new Date().toISOString()
      };

      await saveDynamicFormData(userId, finalFormData, token);

      // Submit application
      await submitApplication(token);

      // Update application status
      await markApplicationCompleted(userId, "In Review", token);
      setIsApplicationCompleted(true);
      setApplicationStatus("In Review");

      toast.success("🎉 Application submitted successfully!", {
        position: "top-center",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          color: 'white',
          borderRadius: '16px',
          fontSize: '16px',
          fontWeight: '600',
          boxShadow: '0 20px 40px rgba(59, 130, 246, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }
      });
      
      // Navigate to dashboard and scroll to top
      navigate('/dashboard');
      setTimeout(() => window.scrollTo(0, 0), 100);
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(`❌ ${error.message || "Failed to submit application"}`, {
        position: "top-center",
        autoClose: 5000,
        style: {
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          color: 'white',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 10px 25px rgba(239, 68, 68, 0.3)',
        }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrev = () => {
    // Clear errors when going back
    setValidationErrors({});

    if (showReview) {
      setShowReview(false);
    } else if (currentStep > 1) {
      navigate(`/application/${currentStep - 1}`)
    } else {
      navigate('/auth')
    }
  }

  const handleEditFromReview = (stepNumber) => {
    setShowReview(false);
    navigate(`/application/${stepNumber}`);
  };

  const handleInputChange = (questionId, value) => {
    // Clear error for this field when user types
    if (validationErrors[questionId]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[questionId];
        return newErrors;
      });
    }

    setFormData(prev => ({
      ...prev,
      [questionId]: value
    }));
  }

  const renderQuestion = (question) => {
    const questionId = question._id;
    const value = formData[questionId] || '';
    const hasError = validationErrors[questionId];

    const questionText = question.question;

    // Determine if this is an optional social media field
    const isSocialMediaField = questionText?.toLowerCase().includes('social media') || 
                              questionText?.toLowerCase().includes('instagram') ||
                              questionText?.toLowerCase().includes('twitter') ||
                              questionText?.toLowerCase().includes('linkedin') ||
                              questionText?.toLowerCase().includes('facebook') ||
                              questionText?.toLowerCase().includes('tiktok');

    const baseInputClass = `w-full bg-black bg-opacity-0 border rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none resize-none transition-all duration-200 select-none ${
      hasError ? "border-red-500 focus:border-red-400" : "border-gray-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-20"
    }`;

    switch (question.type) {
      case 'text':
        return (
          <div key={questionId} className="mb-6">
            <p className="text-white mb-3 font-medium select-none">{questionText}</p>
            <input
              type="text"
              value={value}
              onChange={(e) => handleInputChange(questionId, e.target.value)}
              className={baseInputClass}
              placeholder={isSocialMediaField ? "" : "Your answer..."}
              onCopy={(e) => e.preventDefault()}
              onPaste={(e) => e.preventDefault()}
              onSelectStart={(e) => e.preventDefault()}
            />
            {hasError && (
              <p className="text-red-500 text-sm mt-1 select-none text-center">{hasError}</p>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div key={questionId} className="mb-6">
            <p className="text-white mb-3 font-medium select-none">{questionText}</p>
            <textarea
              value={value}
              onChange={(e) => handleInputChange(questionId, e.target.value)}
              className={`${baseInputClass} h-32`}
              placeholder={isSocialMediaField ? "" : "Your answer (min. 10 characters)..."}
              onCopy={(e) => e.preventDefault()}
              onPaste={(e) => e.preventDefault()}
              onSelectStart={(e) => e.preventDefault()}
            />
            {hasError && (
              <p className="text-red-500 text-sm mt-1 select-none text-center">{hasError}</p>
            )}
          </div>
        );

      case 'radio':
        return (
          <div key={questionId} className="mb-6">
            <p className="text-white mb-3 font-medium select-none">{questionText}</p>
            <div className="flex flex-col gap-3">
              {question.options?.map(option => (
                <label key={option} className="flex items-center py-2 px-3 rounded-xl hover:bg-white hover:bg-opacity-5 transition-all duration-200 cursor-pointer select-none">
                  <input
                    type="radio"
                    name={questionId}
                    value={option}
                    checked={value === option}
                    onChange={() => handleInputChange(questionId, option)}
                    className="mr-3 w-4 h-4 text-blue-600 focus:ring-blue-500 focus:ring-2"
                  />
                  <span className="text-white select-none">{option}</span>
                </label>
              ))}
            </div>
            {hasError && (
              <p className="text-red-500 text-sm mt-1 select-none text-center">{hasError}</p>
            )}
          </div>
        );

      case 'checkbox':
        return (
          <div key={questionId} className="mb-6">
            <p className="text-white mb-3 font-medium select-none">{questionText}</p>
            <div className="space-y-3">
              {question.options?.map(option => (
                <label key={option} className="flex items-center py-2 px-3 rounded-xl hover:bg-white hover:bg-opacity-5 transition-all duration-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Array.isArray(value) ? value.includes(option) : false}
                    onChange={(e) => {
                      const currentValues = Array.isArray(value) ? value : [];
                      if (e.target.checked) {
                        handleInputChange(questionId, [...currentValues, option]);
                      } else {
                        handleInputChange(questionId, currentValues.filter(v => v !== option));
                      }
                    }}
                    className="mr-3 w-4 h-4 text-blue-600 focus:ring-blue-500 focus:ring-2 rounded"
                  />
                  <span className="text-white select-none">{option}</span>
                </label>
              ))}
            </div>
            {hasError && (
              <p className="text-red-500 text-sm mt-1 select-none text-center">{hasError}</p>
            )}
          </div>
        );
        
      case 'video':
        return (
          <VideoRecorder
            questionId={question._id}
            applicationId={applicationId}
            value={formData[question._id] || ''}
            onChange={(newValue) => handleInputChange(question._id, newValue)}
            hasError={validationErrors[question._id]}
          />
        );
        
      case 'file':
        return (
          <div className="mb-6">
            <p className="text-white mb-3 font-medium select-none">{questionText}</p>
            <ImageUploader
              questionId={questionId}
              applicationId={applicationId}
              value={value}
              onChange={(newValue) => handleInputChange(questionId, newValue)}
              hasError={hasError}
            />
            {hasError && (
              <p className="text-red-500 text-sm mt-1 select-none text-center">{hasError}</p>
            )}
          </div>
        );

      case 'profile-photo':
        // Auto-fill name for profile questions
        const isNameField = questionText?.toLowerCase().includes('name');
        const autoFilledValue = isNameField && !value && user?.firstName && user?.lastName 
          ? `${user.firstName} ${user.lastName}` 
          : value;
        
        // Update form data if we auto-filled
        if (isNameField && autoFilledValue !== value) {
          setTimeout(() => handleInputChange(questionId, autoFilledValue), 0);
        }

        return (
          <div className="mb-6">
            <p className="text-white mb-3 font-medium select-none">{questionText}</p>
            {isNameField ? (
              <input
                type="text"
                value={autoFilledValue}
                onChange={(e) => handleInputChange(questionId, e.target.value)}
                className={baseInputClass}
                placeholder={isSocialMediaField ? "" : "Your full name..."}
                onCopy={(e) => e.preventDefault()}
                onPaste={(e) => e.preventDefault()}
                onSelectStart={(e) => e.preventDefault()}
              />
            ) : (
              <ProfilePhotoUploader
                questionId={questionId}
                applicationId={applicationId}
                value={autoFilledValue}
                onChange={(newValue) => handleInputChange(questionId, newValue)}
                hasError={hasError}
              />
            )}
            {hasError && (
              <p className="text-red-500 text-sm mt-1 select-none text-center">{hasError}</p>
            )}
          </div>
        );
        
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
        <p className="text-white ml-4">Loading form...</p>
      </div>
    );
  }

  if (formStructure.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">No form structure found</p>
          <p className="text-gray-400">Please contact support</p>
        </div>
      </div>
    );
  }

  // Show review screen
  if (showReview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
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

        <div className="relative z-10">
          <ProgressBar progress={calculateProgress()} showPercent={true} />

          <div className="min-h-screen flex items-center justify-center px-4 pt-8">
            <div className="w-full max-w-4xl">
              <div className="bg-black bg-opacity-0 backdrop-blur-xl border border-gray-700 rounded-3xl p-8 select-none">
                <ReviewSubmission
                  formStructure={formStructure}
                  formData={formData}
                  onEdit={handleEditFromReview}
                  onBack={handlePrev}
                  onSubmit={handleSubmitApplication}
                  isSubmitting={isSubmitting}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentStepData = formStructure[currentStep - 1];
  if (!currentStepData && !showReview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Step not found</p>
          <button
            onClick={() => navigate('/application/1')}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200"
          >
            Go to Step 1
          </button>
        </div>
      </div>
    );
  }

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

      <div className="relative z-10">
        <ProgressBar progress={calculateProgress()} showPercent={true} />

        <div className="min-h-screen flex items-center justify-center px-4 pt-8">
          <div className="w-full max-w-6xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 text-white">
              <div className="flex items-center">
                <button 
                  onClick={handlePrev} 
                  className="flex items-center justify-center rounded-full mr-3 hover:bg-white hover:bg-opacity-10 transition-all duration-200 p-1"
                >
                  <ArrowLeftCircle className="w-8 h-8" />
                </button>
                <span className="text-sm select-none">Step {currentStep} of {formStructure.length}</span>
              </div>

              <SaveAndExitButton
                formData={formData}
                userId={userId}
                token={token}
                currentStep={currentStep}
              />
            </div>

            {/* Main Content */}
            <div className="bg-black bg-opacity-0 backdrop-blur-xl border border-gray-700 rounded-3xl p-8">
              <h1 className="text-3xl font-bold text-white mb-2 select-none">{currentStepData.title}</h1>
              {currentStepData.description && (
                <p className="text-gray-100 mb-8 select-none">{currentStepData.description}</p>
              )}

              <div className="grid grid-cols-1 gap-8">
                {/* Mobile Steps (Horizontal) */}
                <div className="lg:hidden">
                  <div className="flex justify-center space-x-2 mb-6">
                    {formStructure.map((stepItem, index) => (
                      <div
                        key={stepItem._id}
                        className={`flex flex-col items-center ${index + 1 < currentStep ? 'opacity-100' : 'opacity-60'}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 shadow-md select-none ${
                            index + 1 === currentStep
                              ? "bg-blue-600 text-white shadow-blue-500/50"
                              : index + 1 < currentStep
                                ? "bg-green-600 text-white shadow-green-500/50"
                                : "bg-gray-700 text-gray-300"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <span
                          className={`mt-1 text-xs text-center select-none ${index + 1 === currentStep
                            ? "text-white"
                            : index + 1 < currentStep
                              ? "text-green-400"
                              : "text-gray-400"
                            }`}
                        >
                          {stepItem.title.split(' ')[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:grid lg:grid-cols-4 gap-8">
                  {/* Desktop Steps (Vertical) */}
                  <div className="hidden lg:block lg:col-span-1">
                    <div className="space-y-2">
                      {formStructure.map((stepItem, index) => (
                        <div key={stepItem._id} className="flex items-center">
                          <div className="flex flex-col items-center mr-4">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 shadow-md select-none ${
                                index + 1 === currentStep
                                  ? "bg-blue-600 text-white shadow-blue-500/50"
                                  : index + 1 < currentStep
                                    ? "bg-green-600 text-white shadow-green-500/50"
                                    : "bg-gray-700 text-gray-300"
                              }`}
                            >
                              {index + 1}
                            </div>
                            {index < formStructure.length - 1 && (
                              <div
                                className={`w-0.5 h-8 transition-colors duration-300 ${index + 1 < currentStep ? "bg-green-600" : "bg-gray-600"
                                  }`}
                              ></div>
                            )}
                          </div>
                          <span
                            className={`py-1 text-sm font-medium select-none ${index + 1 === currentStep
                              ? "text-white"
                              : index + 1 < currentStep
                                ? "text-green-400"
                                : "text-gray-400"
                              }`}
                          >
                            {stepItem.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Form Content */}
                  <div className="lg:col-span-3">
                    <div className="bg-black bg-opacity-0 rounded-2xl p-6 min-h-[500px]">
                      <div className="space-y-6">
                        {currentStepData.questions.map(question => renderQuestion(question))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <button
                  onClick={handlePrev}
                  className="px-6 py-3 text-white border border-gray-600 rounded-xl hover:bg-white hover:bg-opacity-10 transition-all duration-200 hover:border-gray-500 select-none"
                >
                  Prev
                </button>

                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className={`px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 select-none ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </span>
                  ) : currentStep === formStructure.length ? "Complete Application" : "Save and Continue"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApplicationForm