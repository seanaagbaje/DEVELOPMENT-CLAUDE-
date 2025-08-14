// components/globalComponents/ReviewSubmission.jsx

import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Edit, Check } from 'lucide-react';

const ReviewSubmission = ({ formStructure, formData, onEdit, onBack, onSubmit, isSubmitting }) => {
  // Use an object to store the open/closed state of each section by its ID
  const [expandedSections, setExpandedSections] = useState({});
  const [consentChecks, setConsentChecks] = useState({
    essential: false,
    marketing: false
  });

  // --- THIS IS THE FIX ---
  // This useEffect now correctly initializes the accordion state.
  // It runs once when the formStructure is loaded.
  useEffect(() => {
    if (formStructure && formStructure.length > 0) {
      const initialExpandedState = {};

      // Set all sections to closed by default
      formStructure.forEach(step => {
        initialExpandedState[step._id] = false;
      });

      // Then, set only the first section to open
      initialExpandedState[formStructure[0]._id] = true;

      setExpandedSections(initialExpandedState);
    }
  }, [formStructure]); // This dependency ensures the effect runs when the form structure is available

  // This function now toggles the state based on the step's unique ID
  const toggleSection = (stepId) => {
    setExpandedSections(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };

  const renderAnswer = (question, value) => {
    if (!value && value !== false) return <span className="text-gray-400 italic">Not answered</span>;
    if (typeof value === 'object' && !Array.isArray(value)) {
      return (
        <div className="space-y-1">
          {Object.entries(value).map(([key, val]) => (
            <p key={key} className="text-white">
              <span className="capitalize">{key}:</span> {val}
            </p>
          ))}
        </div>
      );
    }
    switch (question.type) {
      case 'video':
        if (typeof value === 'string' && (value.startsWith('data:video/') || value.startsWith('http'))) {
          return (
            <div className="space-y-2">
              <video src={value} controls className="w-full max-w-md rounded-xl" />
              <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline text-sm break-all">View Video</a>
            </div>
          );
        }
        return <span className="text-gray-400 italic">No video provided</span>;

      case 'file':
      case 'profile-photo':
        if (typeof value === 'string' && (value.startsWith('data:image/') || value.startsWith('http'))) {
          return (
            <div className="space-y-2">
              <img src={value} alt="Uploaded file" className="w-32 h-32 object-cover rounded-xl" />
              <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline text-sm">View Image</a>
            </div>
          );
        }
        return <span className="text-gray-400 italic">No file uploaded</span>;

      case 'checkbox':
        if (Array.isArray(value) && value.length > 0) {
          return (
            <ul className="list-disc list-inside space-y-1">
              {value.map((item, index) => (
                <li key={index} className="text-white">{item}</li>
              ))}
            </ul>
          );
        }
        return <span className="text-gray-400 italic">No options selected</span>;

      case 'textarea':
        return (
          <div className="bg-gray-800 rounded-xl p-4 max-h-48 overflow-y-auto">
            <p className="text-white whitespace-pre-wrap">{value}</p>
          </div>
        );

      default:
        return <p className="text-white">{value.toString()}</p>;
    }
  };

  // The consent logic was slightly off. 'essential' is the only one required for submission.
  const canSubmit = consentChecks.essential;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Review Your Application</h2>
        <p className="text-gray-300">Please review all your responses before submitting</p>
      </div>

      {/* Review Sections */}
      <div className="space-y-4">
        {formStructure.map((step, stepIndex) => (
          <div key={step._id} className="bg-gray-800 bg-opacity-50 rounded-2xl border border-gray-700 shadow-lg hover:shadow-xl transition-all duration-200">
            <button
              onClick={() => toggleSection(step._id)} // Use the step's unique ID
              className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-700 hover:bg-opacity-30 transition-all duration-200 rounded-2xl"
            >
              <div>
                <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                {step.description && (
                  <p className="text-gray-400 text-sm mt-1">{step.description}</p>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(stepIndex + 1);
                  }}
                  className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-600 hover:bg-opacity-20 rounded-xl transition-all duration-200 hover:scale-105"
                >
                  <Edit className="w-4 h-4" />
                </button>
                {/* The chevron now correctly reflects the state based on the step's ID */}
                {expandedSections[step._id] ? (
                  <ChevronUp className="w-5 h-5 text-gray-400 transition-transform duration-200" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400 transition-transform duration-200" />
                )}
              </div>
            </button>

            {/* The content is now shown based on the state for this specific step ID */}
            {expandedSections[step._id] && (
              <div className="px-6 pb-6 space-y-4 border-t border-gray-700 pt-4 rounded-b-2xl">
                {step.questions.map((question) => {
                  const questionId = question._id;
                  const value = formData[questionId];

                  return (
                    <div key={questionId} className="border-l-2 border-gray-600 pl-4 rounded-l-lg">
                      <h4 className="font-medium text-white mb-2">{question.question}</h4>
                      <div className="ml-2">
                        {renderAnswer(question, value)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Consent Checkboxes */}
      <div className="bg-gray-800 bg-opacity-50 rounded-2xl border border-gray-700 p-6 shadow-lg">
        <h3 className="text-xl font-semibold text-white mb-4">Consent & Agreements</h3>
        <div className="space-y-4">
          <label className="flex items-start space-x-3 cursor-pointer p-3 rounded-xl hover:bg-white hover:bg-opacity-5 transition-all duration-200">
            <input
              type="checkbox"
              checked={consentChecks.essential}
              onChange={(e) => setConsentChecks(prev => ({ ...prev, essential: e.target.checked }))}
              className="mt-1 w-5 h-5 text-blue-600 rounded-lg focus:ring-blue-500 focus:ring-2 bg-gray-700 border-gray-600 transition-all duration-200"
            />
            <div>
              <p className="text-white font-medium">
                I agree to receive essential emails and SMS about my application, account, and residency participation.
                <span className="text-red-400"> This is required to apply.*</span>
              </p>
              <p className="text-gray-400 text-sm mt-1">
                This includes important updates about your application status, account security, and program participation.
              </p>
            </div>
          </label>
          <label className="flex items-start space-x-3 cursor-pointer p-3 rounded-xl hover:bg-white hover:bg-opacity-5 transition-all duration-200">
            <input
              type="checkbox"
              checked={consentChecks.marketing}
              onChange={(e) => setConsentChecks(prev => ({ ...prev, marketing: e.target.checked }))}
              className="mt-1 w-5 h-5 text-blue-600 rounded-lg focus:ring-blue-500 focus:ring-2 bg-gray-700 border-gray-600 transition-all duration-200"
            />
            <div>
              <p className="text-white font-medium">
                I agree to receive marketing and promotional messages (email and SMS) from TradeIT.
    
              </p>
              <p className="text-gray-400 text-sm mt-1">
                This includes newsletters, curriculum updates, and other promotional content.
              </p>
            </div>
          </label>
        </div>
        {!consentChecks.essential && (
          <div className="mt-4 p-3 bg-red-500 bg-opacity-10 border border-red-500 border-opacity-30 rounded-xl">
            <p className="text-red-400 text-sm">
              Though not required, this is highly recommended
            </p>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 pt-6">
        <button
          onClick={onBack}
          className="px-6 py-3 text-white border border-gray-600 rounded-xl hover:bg-white hover:bg-opacity-10 transition-all duration-200 hover:border-gray-500"
        >
          Back to Form
        </button>
        <button
          onClick={() => onSubmit(consentChecks)}
          disabled={!canSubmit || isSubmitting}
          className={`px-8 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 ${canSubmit && !isSubmitting
            ? 'bg-green-600 hover:bg-green-700 text-white'
            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Submitting...
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Submit Application
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ReviewSubmission;