import React, { useState, useEffect } from 'react';
import { useCookies } from '../../hooks/useCookies';
import Button from '../ui/Button';
import CloseButton from '../ui/CloseButton';
import Accordion from '../ui/Accordion';
import { CheckCircle } from 'lucide-react';

const CookiePreferencesModal = () => {
  const { showModal, closeModal, consent, acceptAll, rejectAll, savePreferences } = useCookies();
  const [tempPreferences, setTempPreferences] = useState(consent);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isProcessing, setIsProcessing] = useState({ save: false, accept: false, reject: false });

  // Update temp preferences when consent changes
  useEffect(() => {
    setTempPreferences(consent);
  }, [consent]);

  if (!showModal) return null;

  const cookieCategories = [
    {
      id: 'necessary',
      title: 'Necessary Cookies',
      description: 'These cookies are essential for the website to function properly and cannot be disabled.',
      required: true,
      icon: '🔒',
      details: [
        { label: 'Purpose', value: 'Authentication, security, basic functionality' },
        { label: 'Data Collected', value: 'Session tokens, security preferences' },
        { label: 'Expiration', value: 'Session or 30 days' }
      ]
    },
    {
      id: 'functional',
      title: 'Functional Cookies',
      description: 'These cookies enable enhanced functionality and personalization, such as remembering your preferences.',
      required: false,
      icon: '⚙️',
      details: [
        { label: 'Purpose', value: 'User preferences, language settings, form data' },
        { label: 'Data Collected', value: 'Preferences, settings, form progress' },
        { label: 'Expiration', value: 'Up to 1 year' }
      ]
    },
    {
      id: 'analytics',
      title: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website by collecting and reporting information.',
      required: false,
      icon: '📊',
      details: [
        { label: 'Purpose', value: 'Website performance analysis, user behavior insights' },
        { label: 'Data Collected', value: 'Page views, clicks, user journey, device info' },
        { label: 'Expiration', value: 'Up to 2 years' }
      ]
    },
    {
      id: 'marketing',
      title: 'Marketing Cookies',
      description: 'These cookies are used to deliver personalized advertisements and measure the effectiveness of advertising campaigns.',
      required: false,
      icon: '🎯',
      details: [
        { label: 'Purpose', value: 'Targeted advertising, campaign measurement' },
        { label: 'Data Collected', value: 'Ad interactions, demographic data, interests' },
        { label: 'Expiration', value: 'Up to 1 year' }
      ]
    }
  ];

  const handleToggle = (categoryId, enabled) => {
    setTempPreferences(prev => ({
      ...prev,
      [categoryId]: enabled
    }));
  };

  const handleSave = async () => {
    setIsProcessing({ ...isProcessing, save: true });
    try {
      await savePreferences(tempPreferences);
      setShowConfirmation(true);
      setTimeout(() => {
        setShowConfirmation(false);
        closeModal();
      }, 2000);
    } finally {
      setIsProcessing({ ...isProcessing, save: false });
    }
  };

  // FIXED: Accept All now just sets all toggles to true but preserves individual control
  const handleAcceptAll = async () => {
    setIsProcessing({ ...isProcessing, accept: true });
    try {
      // Set all categories to true in temp preferences (user can still toggle them off)
      const allAccepted = {
        necessary: true,
        functional: true,
        analytics: true,
        marketing: true
      };
      
      // Update local temp preferences for immediate visual feedback
      setTempPreferences(allAccepted);
      
      // Show brief confirmation that all were selected
      setShowConfirmation(true);
      setTimeout(() => {
        setShowConfirmation(false);
      }, 1500);
      
      console.log('✅ All cookies selected in modal - user can still toggle individually');
    } finally {
      setIsProcessing({ ...isProcessing, accept: false });
    }
  };

  // FIXED: Reject All sets only necessary and allows individual control
  const handleRejectAll = async () => {
    setIsProcessing({ ...isProcessing, reject: true });
    try {
      const onlyNecessary = {
        necessary: true,
        functional: false,
        analytics: false,
        marketing: false
      };
      
      // Update local temp preferences immediately
      setTempPreferences(onlyNecessary);
      
      // Show brief confirmation
      setShowConfirmation(true);
      setTimeout(() => {
        setShowConfirmation(false);
      }, 1000);
      
      console.log('✅ All non-necessary cookies rejected - user can still toggle individually');
    } finally {
      setIsProcessing({ ...isProcessing, reject: false });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Enhanced Backdrop with Blur */}
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-md transition-all duration-300"
        onClick={closeModal}
        style={{ backdropFilter: 'blur(8px)' }}
      />
      
      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative backdrop-blur-xl bg-white/95 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border border-white/20 animate-in zoom-in-95 duration-300">
          
          {/* Confirmation Overlay */}
          {showConfirmation && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center z-10 rounded-3xl">
              <div className="text-center space-y-4 animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <CheckCircle size={32} className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {isProcessing.accept ? 'All Cookies Selected!' : 
                     isProcessing.reject ? 'Non-Essential Cookies Rejected!' : 
                     'Preferences Saved!'}
                  </h3>
                  <p className="text-gray-600">
                    {isProcessing.accept 
                      ? 'All cookie categories have been enabled. You can still modify individual settings before saving.'
                      : isProcessing.reject
                      ? 'Only necessary cookies are enabled. You can still enable individual categories before saving.'
                      : 'Your cookie preferences have been updated successfully.'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between p-6 lg:p-8 border-b border-gray-200/50">
            <div className="flex items-center gap-3 lg:gap-4">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <span className="text-white text-lg lg:text-xl">🍪</span>
              </div>
              <div>
                <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
                  Cookie Preferences
                </h2>
                <p className="text-xs lg:text-sm text-gray-600 mt-1">
                  Customize your privacy settings
                </p>
              </div>
            </div>
            <CloseButton 
              onClose={closeModal} 
              className="hover:bg-gray-100/80 backdrop-blur-sm"
              size="medium"
            />
          </div>
          
          {/* Content */}
          <div className="p-6 lg:p-8 overflow-y-auto max-h-[45vh] lg:max-h-[50vh] custom-scrollbar">
            <div className="mb-6 lg:mb-8">
              <p className="text-sm lg:text-base text-gray-700 leading-relaxed">
                We use cookies to improve your experience on our website. You can choose which 
                categories of cookies you allow. Use "Accept All" or "Reject All" as shortcuts, 
                then toggle individual categories as needed. Note that necessary cookies cannot be disabled 
                as they are required for basic website functionality.
              </p>
            </div>
            
            <Accordion 
              data={cookieCategories}
              userPref={tempPreferences}
              onToggle={handleToggle}
            />
          </div>
          
          {/* Footer */}
          <div className="border-t border-gray-200/50 p-6 lg:p-8 bg-gradient-to-r from-gray-50/50 to-gray-100/50 backdrop-blur-sm">
            <div className="flex flex-col lg:flex-row gap-3 lg:gap-4 lg:justify-end">
              <Button
                variant="outline"
                onClick={handleRejectAll}
                disabled={isProcessing.save || isProcessing.accept || isProcessing.reject}
                className="w-full lg:w-auto lg:order-1 border-gray-300 hover:border-red-400 hover:text-red-600 hover:bg-red-50/80"
              >
                {isProcessing.reject ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </span>
                ) : (
                  'Reject All'
                )}
              </Button>
              
              <Button
                variant="secondary"
                onClick={handleSave}
                disabled={isProcessing.save || isProcessing.accept || isProcessing.reject}
                className="w-full lg:w-auto lg:order-2 bg-gray-600 hover:bg-gray-700"
              >
                {isProcessing.save ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </span>
                ) : (
                  'Save Preferences'
                )}
              </Button>
              
              <Button
                variant="primary"
                onClick={handleAcceptAll}
                disabled={isProcessing.save || isProcessing.accept || isProcessing.reject}
                className="w-full lg:w-auto lg:order-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
              >
                {isProcessing.accept ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Selecting All...
                  </span>
                ) : (
                  'Accept All'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiePreferencesModal;