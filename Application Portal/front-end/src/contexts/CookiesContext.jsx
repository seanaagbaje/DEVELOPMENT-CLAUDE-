"use client"

import React, { createContext, useState, useEffect } from 'react';
import { setCookie, getCookiesConsent, consentAPI } from '../services/consentService';

// Create and export the context
export const CookiesContext = createContext(undefined);

// Provider component only
export function CookiesProvider({ children }) {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [consent, setConsent] = useState({
    necessary: true, // Always required
    functional: false,
    analytics: false,
    marketing: false
  });

  useEffect(() => {
    // Check if user has already given consent
    const existingConsent = getCookiesConsent();
    if (existingConsent) {
      setConsent(existingConsent);
      setShowBanner(false); // Don't show banner if consent exists
    } else {
      setShowBanner(true); // Show banner if no consent found
    }
  }, []);

  // Accept All now only updates consent state and hides banner
  const acceptAll = async () => {
    const newConsent = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true
    };
    
    try {
      // Update consent state immediately
      setConsent(newConsent);
      
      // Save to backend and cookies
      await handleConsentUpdate(newConsent, 'accept_all');
      
      // Hide banner but keep modal open if it's open
      setShowBanner(false);
      
      console.log('✅ All cookies accepted');
    } catch (error) {
      console.error('Error accepting all cookies:', error);
    }
  };

  const rejectAll = async () => {
    const newConsent = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false
    };
    
    try {
      // Update consent state immediately
      setConsent(newConsent);
      
      // Save to backend and cookies
      await handleConsentUpdate(newConsent, 'reject_all');
      
      // Hide banner and close modal
      setShowBanner(false);
      setShowModal(false);
      
      console.log('✅ All optional cookies rejected');
    } catch (error) {
      console.error('Error rejecting cookies:', error);
    }
  };

  const savePreferences = async (preferences) => {
    try {
      // Update consent state
      setConsent(preferences);
      
      // Save to backend and cookies
      await handleConsentUpdate(preferences, 'save_preferences');
      
      // Hide banner (preferences saved)
      setShowBanner(false);
      
      console.log('✅ Cookie preferences saved');
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  };

  const handleConsentUpdate = async (newConsent, action) => {
    try {
      // Save to browser cookie
      setCookie(newConsent);
      
      // Send to backend API (this can be async)
      await consentAPI({
        choices: {
          functional: newConsent.functional,
          analytics: newConsent.analytics,
          marketing: newConsent.marketing
        },
        action,
        region: 'US' // You can make this dynamic based on user location
      }, 'POST');

      console.log(`✅ Consent ${action} saved to backend`);
      
    } catch (error) {
      console.error(`Error with consent ${action}:`, error);
      // Even if API fails, keep the UI updated for better UX
      // The cookie is still saved locally
    }
  };

  const openModal = () => {
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  // Function to manually hide banner (useful for testing)
  const hideBanner = () => {
    setShowBanner(false);
  };

  // Context value object
  const contextValue = {
    showBanner,
    showModal,
    consent,
    acceptAll,
    rejectAll,
    savePreferences,
    openModal,
    closeModal,
    hideBanner,
    setShowBanner
  };

  return (
    <CookiesContext.Provider value={contextValue}>
      {children}
    </CookiesContext.Provider>
  );
}