import ConsentLog from '../models/ConsentLog.js';
import { v4 as uuidv4 } from 'uuid';
import { 
  getUserIdFromToken, 
  setCookiesByConsent, 
  clearCookiesByCategory 
} from '../utils/cookieUtil.js';

// Helper function to get cookie options based on environment
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  return {
    httpOnly: true,
    secure: isProduction, // true in production, false in development
    sameSite: isProduction ? 'None' : 'Lax', // 'None' for cross-origin in production
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    signed: true,
    path: '/'
    // Don't set domain - let the browser handle it
  };
};

// @desc    Create new consent record
// @route   POST /api/consent
// @access  Public
export const createConsent = async (req, res) => {
  try {
    const { choices, action, region = 'US' } = req.body;
    
    // Enhanced logging for debugging
    console.log('📥 Consent request received:', {
      choices,
      action,
      region,
      origin: req.headers.origin,
      ip: req.ip,
      env: process.env.NODE_ENV
    });
    
    // Validate required fields
    if (!choices || !action) {
      console.error('❌ Missing required fields:', { choices, action });
      return res.status(400).json({
        success: false,
        message: 'Choices and action are required',
        received: { choices: !!choices, action: !!action }
      });
    }

    // Get user ID if authenticated (optional)
    const userId = getUserIdFromToken(req);
    const consentId = uuidv4();

    // Create consent log entry with try-catch for better error handling
    let consentLog;
    try {
      consentLog = new ConsentLog({
        userId,
        consentId,
        choices: {
          functional: choices.functional || false,
          analytics: choices.analytics || false,
          marketing: choices.marketing || false
        },
        action,
        region,
        version: process.env.CONSENT_VERSION || '1.0.0',
        ipAddress: req.ip || req.connection?.remoteAddress || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown'
      });

      await consentLog.save();
      console.log(`✅ Consent saved to database: ${consentId}`);
    } catch (dbError) {
      console.error('❌ Database save error:', dbError);
      
      // Check if it's a MongoDB connection error
      if (dbError.name === 'MongoNetworkError' || dbError.name === 'MongooseServerSelectionError') {
        return res.status(503).json({
          success: false,
          message: 'Database connection error',
          error: 'Service temporarily unavailable'
        });
      }
      
      throw dbError; // Re-throw if it's not a connection error
    }

    // Set consentId cookie with production-aware settings
    try {
      const cookieOptions = getCookieOptions();
      
      res.cookie('consentId', consentId, cookieOptions);
      console.log(`✅ Cookie set with options:`, {
        ...cookieOptions,
        consentId: consentId.substring(0, 8) + '...' // Log partial ID for security
      });
    } catch (cookieError) {
      console.error('⚠️ Cookie setting error (non-fatal):', cookieError);
      // Continue even if cookie setting fails
    }

    // Handle cookies based on consent choices (non-fatal if fails)
    try {
      setCookiesByConsent(res, choices);
    } catch (consentCookieError) {
      console.error('⚠️ Consent cookie setting error (non-fatal):', consentCookieError);
    }

    console.log(`✅ Consent created: ${consentId} for user: ${userId || 'anonymous'}`);

    res.status(201).json({
      success: true,
      message: 'Consent recorded successfully',
      consentId,
      choices: consentLog.choices
    });

  } catch (error) {
    // Enhanced error logging
    console.error('❌ Create consent error:', {
      message: error.message,
      name: error.name,
      code: error.code,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    
    // Handle specific error types
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Invalid data provided'
      });
    }
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate consent record',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Consent already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to record consent',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Get existing consent record
// @route   GET /api/consent
// @access  Public
export const getConsent = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    const consentId = req.signedCookies?.consentId;

    if (!userId && !consentId) {
      return res.status(404).json({
        success: false,
        message: 'No consent record found'
      });
    }

    let consent;
    
    // Try to find by user ID first, then by consent ID
    if (userId) {
      consent = await ConsentLog.findOne({ userId }).sort({ createdAt: -1 });
    } else if (consentId) {
      consent = await ConsentLog.findOne({ consentId });
    }

    if (!consent) {
      return res.status(404).json({
        success: false,
        message: 'No consent record found'
      });
    }

    // Check if consent version matches current version
    const currentVersion = process.env.CONSENT_VERSION || '1.0.0';
    const versionMatch = consent.version === currentVersion;

    res.json({
      success: true,
      consent: {
        consentId: consent.consentId,
        choices: consent.choices,
        action: consent.action,
        region: consent.region,
        version: consent.version,
        versionMatch,
        createdAt: consent.createdAt,
        updatedAt: consent.updatedAt
      }
    });

  } catch (error) {
    console.error('Get consent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve consent',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Update existing consent record
// @route   PUT /api/consent
// @access  Public
export const updateConsent = async (req, res) => {
  try {
    const { choices, action, region = 'US' } = req.body;
    const userId = getUserIdFromToken(req);
    const consentId = req.signedCookies?.consentId;

    console.log('📝 Update consent request:', { userId, consentId, action });

    if (!choices || !action) {
      return res.status(400).json({
        success: false,
        message: 'Choices and action are required'
      });
    }

    let consent;
    
    // Find existing consent record
    if (userId) {
      consent = await ConsentLog.findOne({ userId }).sort({ createdAt: -1 });
    } else if (consentId) {
      consent = await ConsentLog.findOne({ consentId });
    }

    if (!consent) {
      return res.status(404).json({
        success: false,
        message: 'No consent record found to update'
      });
    }

    // Update consent record
    consent.choices = {
      functional: choices.functional || false,
      analytics: choices.analytics || false,
      marketing: choices.marketing || false
    };
    consent.action = action;
    consent.region = region;
    consent.version = process.env.CONSENT_VERSION || '1.0.0';
    consent.ipAddress = req.ip || req.connection?.remoteAddress || 'unknown';
    consent.userAgent = req.get('User-Agent') || 'unknown';
    
    await consent.save();

    // Handle cookies based on updated consent
    try {
      setCookiesByConsent(res, choices);

      // Clear cookies for categories that were disabled
      const disabledCategories = [];
      if (!choices.functional) disabledCategories.push('functional');
      if (!choices.analytics) disabledCategories.push('analytics');
      if (!choices.marketing) disabledCategories.push('marketing');
      
      if (disabledCategories.length > 0) {
        clearCookiesByCategory(res, disabledCategories);
      }
    } catch (cookieError) {
      console.error('⚠️ Cookie update error (non-fatal):', cookieError);
    }

    console.log(`✅ Consent updated: ${consent.consentId} for user: ${userId || 'anonymous'}`);

    res.json({
      success: true,
      message: 'Consent updated successfully',
      choices: consent.choices
    });

  } catch (error) {
    console.error('Update consent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update consent',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Delete consent record (withdraw all consent)
// @route   DELETE /api/consent
// @access  Public
export const deleteConsent = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    const consentId = req.signedCookies?.consentId;

    if (!userId && !consentId) {
      return res.status(404).json({
        success: false,
        message: 'No consent record found to delete'
      });
    }

    let result;
    
    // Delete consent record(s)
    if (userId) {
      result = await ConsentLog.deleteMany({ userId });
    } else if (consentId) {
      result = await ConsentLog.deleteOne({ consentId });
    }

    if (!result || result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'No consent record found to delete'
      });
    }

    // Clear all non-necessary cookies
    try {
      clearCookiesByCategory(res, ['functional', 'analytics', 'marketing']);
      
      // Clear consent cookie
      const cookieOptions = getCookieOptions();
      res.clearCookie('consentId', cookieOptions);
    } catch (cookieError) {
      console.error('⚠️ Cookie clearing error (non-fatal):', cookieError);
    }

    console.log(`✅ Consent deleted for user: ${userId || 'anonymous'}`);

    res.json({
      success: true,
      message: 'Consent deleted successfully',
      deletedCount: result.deletedCount
    });

  } catch (error) {
    console.error('Delete consent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete consent',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};