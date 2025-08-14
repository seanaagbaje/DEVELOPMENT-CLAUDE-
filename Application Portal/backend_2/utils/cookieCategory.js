export const COOKIE_CATEGORIES = {
  necessary: {
    name: 'Necessary Cookies',
    description: 'Essential cookies required for basic website functionality and security',
    required: true,
    cookies: [
      'auth_token',           // JWT authentication token
      'refresh_token',        // JWT refresh token  
      'user_journey',         // User navigation tracking
      '_csrf',               // CSRF protection token
      'consentId'            // Cookie consent identifier
    ],
    purpose: 'Authentication, security, session management, consent tracking',
    expiration: '30 days (auth) / 1 year (consent)',
    dataCollected: 'User ID, session state, security tokens, consent choices'
  },
  
  functional: {
    name: 'Functional Cookies',
    description: 'Cookies that enhance website functionality and user experience',
    required: false,
    cookies: [
      'form_session',         // Application form progress
      'last_visited_section', // Last form section visited
      'notification_prefs',   // User notification preferences
      'form_session_data',    // Serialized form data for recovery
      'application_step'      // Current application step
    ],
    purpose: 'Form progress saving, user preferences, enhanced navigation',
    expiration: '1 year',
    dataCollected: 'Form progress, preferences, navigation history'
  },
  
  analytics: {
    name: 'Analytics Cookies', 
    description: 'Cookies used to understand website usage and improve performance',
    required: false,
    cookies: [
      'application_analytics', // Application completion tracking
      '_ga',                  // Google Analytics (if used)
      '_gid',                 // Google Analytics session (if used)
      'performance_metrics'   // Custom performance tracking
    ],
    purpose: 'Website analytics, performance monitoring, usage insights',
    expiration: '2 years',
    dataCollected: 'Page views, user interactions, performance metrics, anonymized usage patterns'
  },
  
  marketing: {
    name: 'Marketing Cookies',
    description: 'Cookies used for advertising and marketing communications',
    required: false,
    cookies: [
      'marketing_prefs',      // Marketing communication preferences
      'campaign_tracking',    // Marketing campaign attribution
      'ad_targeting'          // Advertising personalization (if used)
    ],
    purpose: 'Targeted communications, campaign measurement, personalized content',
    expiration: '1 year',
    dataCollected: 'Communication preferences, campaign interactions, demographic data'
  }
};

// Get cookies for a specific category
export const getCookiesForCategory = (category) => {
  return COOKIE_CATEGORIES[category]?.cookies || [];
};

// Check if a cookie belongs to a specific category
export const getCategoryForCookie = (cookieName) => {
  for (const [category, config] of Object.entries(COOKIE_CATEGORIES)) {
    if (config.cookies.includes(cookieName)) {
      return category;
    }
  }
  return null;
};

// Get all non-necessary categories
export const getOptionalCategories = () => {
  return Object.keys(COOKIE_CATEGORIES).filter(category => 
    !COOKIE_CATEGORIES[category].required
  );
};