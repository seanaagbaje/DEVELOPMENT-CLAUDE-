import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 🗜️ COMPRESSION FOR FREE TIER
export const uploadToCloudinary = async (file, options = {}) => {
  try {
    const isVideo = options.resource_type === 'video';
    
    // Ensure we have a valid string for Cloudinary
    let uploadData = file;
    
    // If it's a Buffer, convert to base64 string
    if (Buffer.isBuffer(file)) {
      const b64 = file.toString('base64');
      const mimeType = options.mimetype || 'image/jpeg';
      uploadData = `data:${mimeType};base64,${b64}`;
    }
    
    // If it's not a string at this point, there's an issue
    if (typeof uploadData !== 'string') {
      throw new Error('Invalid file format. Expected string or Buffer.');
    }
    
    // Compression settings with increased quality for new limits
    const optimizedOptions = {
      // Core compression settings
      quality: 'auto:good',     // Better quality for larger limits
      fetch_format: 'auto',     // Auto WebP/AVIF when supported
      
      // 🖼️ IMAGE COMPRESSION (Better quality for 2MB limit)
      ...(!isVideo && {
        width: 800,             // Increased for better quality
        height: 600,            // Increased for better quality
        crop: 'limit',          // Only resize if larger
      }),
      
      // 🎥 VIDEO COMPRESSION (Better quality for 15MB limit)
      ...(isVideo && {
        width: 1280,            // Increased for better quality
        height: 720,            // Increased for better quality
        crop: 'limit',
        video_codec: 'h264',
        bit_rate: '800k',       // Increased bitrate for better quality
        fps: 24,                // Standard framerate
        audio_codec: 'aac',
        audio_frequency: 44100, // Standard audio quality
      }),
      
      // Remove non-Cloudinary options and merge user options
      ...Object.fromEntries(
        Object.entries(options).filter(([key]) => key !== 'mimetype')
      ),
    };

    const result = await cloudinary.uploader.upload(uploadData, optimizedOptions);
    
    // Log upload for monitoring
    console.log(`✅ Uploaded ${isVideo ? 'video' : 'image'}: ${(result.bytes / 1024 / 1024).toFixed(2)}MB`);
    
    return result;
  } catch (error) {
    console.error('❌ Cloudinary upload failed:', error);
    throw new Error('Upload failed: ' + error.message);
  }
};

// Delete files from Cloudinary
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  try {
    if (!publicId) return null;
    
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });
    
    console.log(`🗑️ Deleted ${resourceType}: ${publicId}`);
    return result;
  } catch (error) {
    console.error('❌ Deletion failed:', error);
    return null; // Don't throw - deletion failure shouldn't break the app
  }
};

// Extract public ID from Cloudinary URL
export const extractPublicIdFromUrl = (url) => {
  if (!url || !url.includes('cloudinary.com')) return null;
  
  try {
    const urlParts = url.split('/');
    const uploadIndex = urlParts.findIndex(part => part === 'upload');
    
    if (uploadIndex === -1) return null;
    
    let publicIdParts = urlParts.slice(uploadIndex + 1);
    
    // Remove version if present (v1234567890)
    if (publicIdParts[0] && publicIdParts[0].startsWith('v')) {
      publicIdParts = publicIdParts.slice(1);
    }
    
    // Join and remove extension
    const publicIdWithExt = publicIdParts.join('/');
    const lastDotIndex = publicIdWithExt.lastIndexOf('.');
    
    return lastDotIndex > -1 ? publicIdWithExt.substring(0, lastDotIndex) : publicIdWithExt;
  } catch (error) {
    console.error('❌ Error extracting public ID:', error);
    return null;
  }
};

// 📊 USAGE MONITORING
export const getCloudinaryUsage = async () => {
  try {
    const usage = await cloudinary.api.usage();
    
    return {
      credits_used: usage.credits?.usage || 0,
      credits_limit: usage.credits?.limit || 25,
      storage_used_gb: Math.round((usage.storage?.usage || 0) / (1024 * 1024 * 1024) * 100) / 100,
      bandwidth_used_gb: Math.round((usage.bandwidth?.usage || 0) / (1024 * 1024 * 1024) * 100) / 100,
      transformations_used: usage.transformations?.usage || 0,
      percentage_used: Math.round(((usage.credits?.usage || 0) / (usage.credits?.limit || 25)) * 100)
    };
  } catch (error) {
    console.error('❌ Failed to get usage stats:', error);
    return null;
  }
};

// ✅ CHECK IF APPROACHING 80% USAGE LIMIT (Required by middleware)
export const isApproachingLimits = async () => {
  try {
    const usage = await getCloudinaryUsage();
    if (!usage) return false;
    
    return usage.percentage_used > 80; // 80% threshold
  } catch (error) {
    console.error('❌ Usage check failed:', error);
    return false; // Don't block uploads if check fails
  }
};

// Batch delete - more efficient for cleanup
export const batchDeleteFromCloudinary = async (publicIds, resourceType = 'image') => {
  try {
    if (!publicIds || publicIds.length === 0) return null;
    
    // Cloudinary limit: 100 files per batch
    const chunks = [];
    for (let i = 0; i < publicIds.length; i += 100) {
      chunks.push(publicIds.slice(i, i + 100));
    }
    
    const results = [];
    for (const chunk of chunks) {
      const result = await cloudinary.api.delete_resources(chunk, {
        resource_type: resourceType
      });
      results.push(result);
      
      // Small delay between batches to avoid rate limits
      if (chunks.length > 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    console.log(`🗑️ Batch deleted ${publicIds.length} ${resourceType}s`);
    return results;
  } catch (error) {
    console.error('❌ Batch deletion failed:', error);
    return null;
  }
};

// Get list of all resources for cleanup
export const getResourcesForCleanup = async (resourceType = 'image', maxAge = 30) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - maxAge);
    
    const resources = await cloudinary.api.resources({
      resource_type: resourceType,
      type: 'upload',
      max_results: 500, // Cloudinary limit per request
    });
    
    // Filter by age
    const oldResources = resources.resources.filter(resource => {
      const createdAt = new Date(resource.created_at);
      return createdAt < cutoffDate;
    });
    
    return oldResources.map(resource => resource.public_id);
  } catch (error) {
    console.error('❌ Failed to get resources for cleanup:', error);
    return [];
  }
};