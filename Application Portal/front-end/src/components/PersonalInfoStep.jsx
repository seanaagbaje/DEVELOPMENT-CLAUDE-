"use client"

import React, { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { ArrowLeft, ArrowLeftCircle } from "lucide-react"
import ProgressBar from "./ProgressBar"
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'

const PersonalInfoStep = () => {
  const navigate = useNavigate()
  const { step } = useParams()
  const currentSubStep = parseInt(step) || 1
  const { formData, updateFormData } = useAuth()

  // State management
  const [error, setError] = useState("")
  const [showError, setShowError] = useState(false) // Only show error after submission attempt
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [phoneValue, setPhoneValue] = useState("")
  const [countryData, setCountryData] = useState({ country: 'us', dialCode: '1' })

  useEffect(() => {
    if (formData.phone) {
      setPhoneValue(formData.phone)
    }
  }, [])

  const totalMainSteps = 4;
  const personalInfoSubSteps = 8; // Now 8 steps total
  const currentMainStep = 1;

  const calculateProgress = () => {
    const subStepProgress = ((currentSubStep - 1) / personalInfoSubSteps) * (100 / totalMainSteps);
    return Math.round(subStepProgress + (currentMainStep - 1) * (100 / totalMainSteps));
  }

  // Function to get content and validation for each step
  const getStepContent = () => {
    switch (currentSubStep) {
      case 1:
        return {
          title: "Personal Info",
          subtitle: "Let’s get to know you! Please type your full name.",
          placeholder: "Enter  your full name?",
          field: "name",
          value: formData.name,
          type: "text",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "Name is required"
            }
            if (value.trim().length < 2) {
              return "Name must be at least 2 characters"
            }
            return null
          }
        }
      case 2:
        return {
          title: "Personal Info",
          subtitle: "Please enter the best email to reach you with important information.",
          placeholder: "Enter your email address?",
          field: "email",
          value: formData.email,
          type: "email",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "Email is required"
            }
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
            if (!emailRegex.test(value)) {
              return "Please enter a valid email address"
            }
            return null
          }
        }
      case 3:
        return {
          title: "Personal Info",
          subtitle: "Attach the best phone number to reach you for important updates.",
          placeholder: "Enter your phone number",
          field: "phone",
          value: phoneValue,
          type: "tel",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "Phone number is required"
            }
            // Remove country code and check if remaining digits are valid
            const phoneDigits = value.replace(/[^\d]/g, '')
            if (phoneDigits.length < 10) {
              return "Please enter a valid phone number"
            }
            return null
          }
        }
      case 4:
        return {
          title: "Personal Info",
          subtitle: "What is the best address to contact you? We’ll need it to send gifts your way?",
          placeholder: "Street Address",
          field: "streetAddress",
          value: formData.streetAddress || "",
          type: "text",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "Street address is required"
            }
            if (value.trim().length < 5) {
              return "Please enter a complete street address"
            }
            return null
          }
        }
      case 5:
        return {
          title: "Personal Info",
          subtitle: "Which city do you live in?",
          placeholder: "City",
          field: "city",
          value: formData.city || "",
          type: "text",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "City is required"
            }
            return null
          }
        }
      case 6:
        return {
          title: "Personal Info",
          subtitle: "What state or province are you in?",
          placeholder: "State/Province",
          field: "state",
          value: formData.state || "",
          type: "text",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "State/Province is required"
            }
            return null
          }
        }
      case 7:
        return {
          title: "Personal Info",
          subtitle: "What's your postal/zip code?",
          placeholder: "Zip/Postal Code",
          field: "zipCode",
          value: formData.zipCode || "",
          type: "text",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "Zip/Postal code is required"
            }
            return null
          }
        }
      case 8:
        return {
          title: "Personal Info",
          subtitle: "Which country do you reside in?",
          placeholder: "Country",
          field: "country",
          value: formData.country || "",
          type: "text",
          validation: (value) => {
            if (!value || value.trim().length === 0) {
              return "Country is required"
            }
            return null
          }
        }
      default:
        return {}
    }
  }

  const stepContent = getStepContent()

  // Reset error when step changes
  useEffect(() => {
    setError("")
    setShowError(false)
  }, [currentSubStep])

  const handleInputChange = (e) => {
    const value = e.target.value
    updateFormData(stepContent.field, value)
    // Clear error when user starts typing after a submission attempt
    if (showError) {
      setShowError(false)
      setError("")
    }
  }

  const handlePhoneChange = (value, country) => {
    setPhoneValue(value)
    setCountryData(country)
    updateFormData("phone", value)
    updateFormData("phoneCountry", country.countryCode)
    // Clear error when user starts typing after a submission attempt
    if (showError) {
      setShowError(false)
      setError("")
    }
  }

  const isValid = stepContent.validation ? !stepContent.validation(stepContent.value) : true

  const handleNext = (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    const validationError = stepContent.validation(stepContent.value)
    if (validationError) {
      setError(validationError)
      setShowError(true)
      setIsSubmitting(false)
      return
    }

    // If validation passes, proceed to next step or terms
    if (currentSubStep < 8) {
      navigate(`/onboarding/personal-info/${currentSubStep + 1}`)
    } else {
      navigate('/onboarding/terms')
    }
    setIsSubmitting(false)
  }

  const handlePrev = () => {
    if (currentSubStep > 1) {
      navigate(`/onboarding/personal-info/${currentSubStep - 1}`)
    } else {
      navigate('/')
    }
  }

  // Handle Enter key submission
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isSubmitting) {
      handleNext(e)
    }
  }

  // Handle Enter key for phone input specifically
  const handlePhoneKeyPress = (e) => {
    if (e.key === 'Enter' && !isSubmitting) {
      e.preventDefault()
      handleNext(e)
    }
  }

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
        
        <div className="min-h-screen flex flex-col px-4 py-8">
          <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col">
            {/* Step Indicator */}
            <div className="flex items-center text-white mb-12 pt-8">
              <button onClick={handlePrev} className="flex items-center justify-center rounded-full mr-3">
                <ArrowLeftCircle className="w-8 h-8" />
              </button>
              <span className="text-sm">Step 1 of 4</span>
            </div>

            {/* Main Content Container - Centered */}
            <div className="flex-1 flex flex-col justify-center max-w-xl mx-auto w-full">
              {/* Form Content */}
              <div className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{stepContent.title}</h1>
                <p className="text-gray-300 text-lg mb-8">{stepContent.subtitle}</p>

                {currentSubStep === 3 ? (
                  <div className="space-y-2">
                    <PhoneInput
                      country={'us'}
                      value={phoneValue}
                      onChange={handlePhoneChange}
                      onKeyDown={handlePhoneKeyPress}
                      inputProps={{
                        name: 'phone',
                        required: true,
                        autoFocus: true
                      }}
                      containerStyle={{
                        width: '100%'
                      }}
                      inputStyle={{
                        width: '100%',
                        height: '56px',
                        fontSize: '18px',
                        backgroundColor: 'transparent',
                        border: `1px solid ${error && showError ? '#ef4444' : '#4b5563'}`,
                        borderRadius: '12px',
                        color: 'white',
                        paddingLeft: '60px'
                      }}
                      buttonStyle={{
                        backgroundColor: 'transparent',
                        border: `1px solid ${error && showError ? '#ef4444' : '#4b5563'}`,
                        borderRight: 'none',
                        borderRadius: '12px 0 0 12px'
                      }}
                      dropdownStyle={{
                        backgroundColor: '#1f2937',
                        border: '1px solid #4b5563',
                        color: 'white'
                      }}
                      searchStyle={{
                        backgroundColor: '#374151',
                        color: 'white',
                        border: '1px solid #4b5563'
                      }}
                      enableSearch={true}
                      disableSearchIcon={false}
                      countryCodeEditable={true}
                      specialLabel=""
                    />
                  </div>
                ) : (
                  <input
                    type={stepContent.type}
                    placeholder={stepContent.placeholder}
                    value={stepContent.value}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    autoFocus
                    className={`w-full bg-transparent border rounded-xl px-4 py-4 text-white placeholder-gray-400 focus:outline-none focus:ring-1 text-lg transition-colors ${error && showError
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-600 focus:border-blue-500 focus:ring-blue-500'
                      }`}
                  />
                )}

                {error && showError && (
                  <p className="text-red-400 text-sm mt-2">{error}</p>
                )}
              </div>

              {/* Navigation Buttons - Raised higher */}
              <div className="flex justify-between items-center mt-8">
                <button
                  onClick={handlePrev}
                  disabled={currentSubStep === 1 || isSubmitting}
                  className="flex items-center px-8 py-3 text-white border border-gray-600 rounded-xl hover:bg-white hover:bg-opacity-10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Prev
                </button>

                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className={`px-12 py-3 rounded-xl transition-colors font-medium ${
                    !isSubmitting 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                      : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Verifying...
                    </span>
                  ) : "Next"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for phone input styling */}
      <style jsx>{`
        .react-tel-input .form-control:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 1px #3b82f6 !important;
        }
        
        .react-tel-input .flag-dropdown {
          background-color: transparent !important;
        }
        
        .react-tel-input .flag-dropdown:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
        }
        
        .react-tel-input .selected-flag {
          background-color: transparent !important;
        }
        
        .react-tel-input .selected-flag:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
        }
        
        .react-tel-input .country-list {
          background-color: white !important;
          border: 1px solid #e5e7eb !important;
        }
        
        .react-tel-input .country-list .country {
          background-color: white !important;
          color: #1f2937 !important;
        }
        
        .react-tel-input .country-list .country:hover {
          background-color: #f3f4f6 !important;
        }
        
        .react-tel-input .country-list .country.highlight {
          background-color: #3b82f6 !important;
          color: white !important;
        }
        
        .react-tel-input .search-box {
          background-color: white !important;
          color: #1f2937 !important;
          border: 1px solid #e5e7eb !important;
        }
        
        .react-tel-input .search-box::placeholder {
          color: #6b7280 !important;
        }
      `}</style>
    </div>
  )
}

export default PersonalInfoStep;