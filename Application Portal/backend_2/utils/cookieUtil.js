import jwt from 'jsonwebtoken';
import { COOKIE_CATEGORIES } from './cookieCategory.js';

// Extract user ID from JWT token in Authorization header
export const getUserIdFromToken = (req) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId || decoded.id;
  } catch (error) {
    // Token is invalid or expired
    return null;
  }
};

// Set cookies based on user consent
export const setCookiesByConsent = (res, choices) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAMESITE || 'Strict',
    domain: process.env.COOKIE_DOMAIN,
    signed: true
  };

  // Log consent-based cookie handling
  Object.entries(COOKIE_CATEGORIES).forEach(([category, config]) => {
    if (category === 'necessary') {
      console.log(`✅ Allowing ${category} cookies (always required)`);
    } else if (choices[category]) {
      console.log(`✅ Allowing ${category} cookies (user consented)`);
    } else {
      console.log(`❌ Blocking ${category} cookies (user declined)`);
      // Clear these cookies
      config.cookies.forEach(cookieName => {
        res.clearCookie(cookieName, cookieOptions);
      });
    }
  });
};

// Clear cookies by category when consent is withdrawn
export const clearCookiesByCategory = (res, categories) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAMESITE || 'Strict',
    domain: process.env.COOKIE_DOMAIN,
    signed: true
  };

  categories.forEach(category => {
    if (COOKIE_CATEGORIES[category] && category !== 'necessary') {
      COOKIE_CATEGORIES[category].cookies.forEach(cookieName => {
        res.clearCookie(cookieName, cookieOptions);
        console.log(`🗑️ Cleared ${cookieName} cookie (${category} category)`);
      });
    }
  });
};

// Check if user has consented to a specific cookie category
export const hasConsentForCategory = async (req, category) => {
  try {
    // This is a utility function that can be used in other controllers
    // to check consent before setting category-specific cookies
    
    const consentId = req.signedCookies.consentId;
    if (!consentId) return false;
    
    const ConsentLog = (await import('../models/ConsentLog.js')).default;
    const consent = await ConsentLog.findOne({ consentId });
    
    if (!consent) return false;
    
    // Necessary cookies are always allowed
    if (category === 'necessary') return true;
    
    return consent.choices[category] || false;
  } catch (error) {
    console.error('Error checking consent:', error);
    return false;
  }
};