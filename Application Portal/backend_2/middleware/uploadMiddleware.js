import multer from 'multer';

// 🚨 FILE SIZE LIMITS
const FILE_LIMITS = {
  image: 2 * 1024 * 1024,   // 2MB max for images (increased from 800KB)
  video: 15 * 1024 * 1024,  // 15MB max for videos (increased from 5MB)
  profile: 1 * 1024 * 1024, // 1MB max for profile photos (increased from 500KB)
};

// Memory storage (don't save to disk)
const storage = multer.memoryStorage();

// File type validation
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'video' || file.fieldname === 'applicationVideo') {
    if (!file.mimetype.startsWith('video/')) {
      return cb(new Error('Only video files are allowed'), false);
    }
  } else {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false);
    }
  }
  cb(null, true);
};

// Create upload middleware with size limits
const createUpload = (maxSize, fieldName) => {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxSize,
      files: 1,
    }
  }).single(fieldName);
};

// Monitor usage but don't block uploads
export const checkUsageLimits = async (req, res, next) => {
  try {
    // Import here to avoid circular dependency
    const { getCloudinaryUsage } = await import('../utils/cloudinary.js');
    const usage = await getCloudinaryUsage();
    
    if (usage) {
      // Log usage for monitoring but don't block
      if (usage.percentage_used > 90) {
        console.log(`⚠️  Cloudinary usage at ${usage.percentage_used}% - cleanup may be needed`);
      }
      
      // Add usage info to request for logging
      req.cloudinaryUsage = usage;
    }
    
    next();
  } catch (error) {
    console.error('❌ Usage check failed:', error);
    next(); // Continue regardless of check failure
  }
};

// Handle upload errors with direct messages
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      // Determine which type of file based on the route or field
      let fileType = 'File';
      let sizeLimit = '';
      
      if (req.route?.path?.includes('profile') || req.file?.fieldname === 'photo') {
        fileType = 'Profile photo';
        sizeLimit = '1MB';
      } else if (req.route?.path?.includes('video') || req.file?.fieldname === 'video') {
        fileType = 'Video';
        sizeLimit = '15MB';
      } else if (req.route?.path?.includes('image') || req.file?.fieldname === 'image') {
        fileType = 'Image';
        sizeLimit = '2MB';
      }
      
      return res.status(400).json({
        error: `${fileType} exceeds the ${sizeLimit} size limit.`
      });
    }
  }
  
  if (error.message.includes('Only')) {
    return res.status(400).json({
      error: error.message
    });
  }
  
  next(error);
};

// 📁 EXACT EXPORTS TO MATCH YOUR ROUTES

// ✅ For userRoutes.js - Profile photo upload (500KB limit)
export const uploadSinglePhoto = createUpload(FILE_LIMITS.profile, 'photo');

// ✅ For applicationRoutes.js - Image upload (800KB limit)
export const uploadSingleImage = createUpload(FILE_LIMITS.image, 'image');

// ✅ For applicationRoutes.js - Video upload (5MB limit)
export const uploadSingleVideo = createUpload(FILE_LIMITS.video, 'video');

// ✅ For adminRoutes.js - Admin profile photo upload (500KB limit)
export const uploadProfilePhotoMiddleware = createUpload(FILE_LIMITS.profile, 'photo');

// 🚀 NEW OPTIMIZED EXPORTS (for future use)
export const uploadProfilePhoto = createUpload(FILE_LIMITS.profile, 'photo');
export const uploadApplicationImage = createUpload(FILE_LIMITS.image, 'image');
export const uploadApplicationVideo = createUpload(FILE_LIMITS.video, 'video');

// Combined middleware for routes with usage checking
export const uploadWithLimits = (type) => {
  return [
    checkUsageLimits,
    type === 'profile' ? uploadSinglePhoto :
    type === 'image' ? uploadSingleImage :
    type === 'video' ? uploadSingleVideo :
    uploadSingleImage,
    handleUploadError
  ];
};