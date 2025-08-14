import React, { useState } from 'react';
import { useCookies } from '../../hooks/useCookies';
import Button from '../ui/Button';

const CookieBanner = () => {
  const { showBanner, acceptAll, rejectAll, openModal } = useCookies();
  const [isProcessing, setIsProcessing] = useState({ accept: false, reject: false });

  if (!showBanner) return null;

  const handleAcceptAll = async () => {
    setIsProcessing({ ...isProcessing, accept: true });
    try {
      await acceptAll();
    } finally {
      setIsProcessing({ ...isProcessing, accept: false });
    }
  };

  const handleRejectAll = async () => {
    setIsProcessing({ ...isProcessing, reject: true });
    try {
      await rejectAll();
    } finally {
      setIsProcessing({ ...isProcessing, reject: false });
    }
  };

  return (
    <>
      {/* Desktop Version - Compact Bottom Banner */}
      <div className="hidden lg:block fixed bottom-0 left-0 right-0 z-50 p-3 animate-in slide-in-from-bottom duration-500">
        <div className="max-w-6xl mx-auto">
          <div className="backdrop-blur-xl bg-white/90 border border-white/20 shadow-2xl rounded-2xl overflow-hidden">
            <div className="p-4">
              <div className="flex items-center gap-4">
                {/* Icon and Title - Compact */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
                    <span className="text-white text-xs">🍪</span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Cookie Preferences
                  </h3>
                </div>
                
                {/* Compact Message */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-700 leading-relaxed">
                    We use cookies to enhance your experience. 
                    <a 
                      href="/privacy-policy" 
                      className="text-blue-600 hover:text-blue-700 underline underline-offset-2 transition-colors ml-1"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Privacy Policy
                    </a>
                    {' '}|{' '}
                    <a 
                      href="/cookie-policy" 
                      className="text-blue-600 hover:text-blue-700 underline underline-offset-2 transition-colors"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Cookie Policy
                    </a>
                  </p>
                </div>
                
                {/* Compact Buttons */}
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="small"
                    onClick={handleRejectAll}
                    disabled={isProcessing.reject || isProcessing.accept}
                    className="whitespace-nowrap text-xs px-3 py-1.5 border-gray-300 hover:border-gray-400 hover:bg-gray-50/80"
                  >
                    {isProcessing.reject ? (
                      <span className="flex items-center gap-1">
                        <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                        Processing
                      </span>
                    ) : (
                      'Reject All'
                    )}
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={openModal}
                    disabled={isProcessing.reject || isProcessing.accept}
                    className="whitespace-nowrap text-xs px-3 py-1.5 hover:bg-gray-100/80"
                  >
                    Manage
                  </Button>
                  
                  <Button
                    variant="primary"
                    size="small"
                    onClick={handleAcceptAll}
                    disabled={isProcessing.reject || isProcessing.accept}
                    className="whitespace-nowrap text-xs px-3 py-1.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-md hover:shadow-lg"
                  >
                    {isProcessing.accept ? (
                      <span className="flex items-center gap-1">
                        <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                        Processing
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
      </div>

      {/* Mobile Version - Centered Modal (unchanged) */}
      <div className="lg:hidden fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-500">
        {/* Mobile Backdrop */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        
        {/* Mobile Cookie Card */}
        <div className="relative backdrop-blur-xl bg-white/95 border border-white/20 shadow-2xl rounded-3xl overflow-hidden max-w-sm w-full animate-in slide-in-from-bottom duration-500">
          <div className="p-6">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg mx-auto mb-4">
                <span className="text-white text-2xl">🍪</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Cookie Preferences
              </h3>
              <p className="text-sm text-gray-600">
                Customize your privacy settings
              </p>
            </div>
            
            {/* Content */}
            <div className="space-y-4 mb-6">
              <p className="text-sm text-gray-700 leading-relaxed text-center">
                We use cookies to enhance your experience, analyze traffic, and personalize content. 
                You can customize your preferences or review our{' '}
                <a 
                  href="/privacy-policy" 
                  className="text-blue-600 hover:text-blue-700 underline underline-offset-2 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>
                {' '}and{' '}
                <a 
                  href="/cookie-policy" 
                  className="text-blue-600 hover:text-blue-700 underline underline-offset-2 transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cookie Policy
                </a>
                .
              </p>
            </div>
            
            {/* Buttons */}
            <div className="space-y-3">
              <Button
                variant="primary"
                size="medium"
                onClick={handleAcceptAll}
                disabled={isProcessing.reject || isProcessing.accept}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
              >
                {isProcessing.accept ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </span>
                ) : (
                  'Accept All'
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="medium"
                onClick={openModal}
                disabled={isProcessing.reject || isProcessing.accept}
                className="w-full hover:bg-gray-100/80 backdrop-blur-sm"
              >
                Manage Preferences
              </Button>
              
              <Button
                variant="outline"
                size="medium"
                onClick={handleRejectAll}
                disabled={isProcessing.reject || isProcessing.accept}
                className="w-full border-gray-300 hover:border-gray-400 hover:bg-gray-50/80 backdrop-blur-sm"
              >
                {isProcessing.reject ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </span>
                ) : (
                  'Reject All'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CookieBanner;