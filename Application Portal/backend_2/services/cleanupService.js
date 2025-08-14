import cron from 'node-cron';
import { v2 as cloudinary } from 'cloudinary';
import { extractPublicIdFromUrl, getCloudinaryUsage } from '../utils/cloudinary.js';
import User from '../models/User.js';
import Application from '../models/Application.js';

// 🗓️ CLEANUP SCHEDULE SETTINGS
const CLEANUP_SETTINGS = {
  incompleteAppDays: 10,   // ❌ Delete incomplete applications after 10 days
  inactiveUserDays: 90,    // 👤 Delete files from inactive users after 90 days
  tempFileDays: 3,         // 📁 Delete old temporary files after 3 days
};

// 🧹 MAIN CLEANUP FUNCTION
export const performCleanup = async () => {
  console.log('🧹 Starting Cloudinary cleanup...');
  
  try {
    const startUsage = await getCloudinaryUsage();
    console.log(`📊 Starting usage: ${startUsage?.percentage_used || 0}%`);
    
    let totalDeleted = 0;
    
    // 1️⃣ Clean incomplete applications (MOST AGGRESSIVE)
    totalDeleted += await cleanIncompleteApplications();
    
    // 2️⃣ Clean inactive user files
    totalDeleted += await cleanInactiveUserFiles();
    
    // 3️⃣ Clean orphaned files (files not in database)
    totalDeleted += await cleanOrphanedFiles();
    
    const endUsage = await getCloudinaryUsage();
    console.log(`✅ Cleanup complete! Deleted ${totalDeleted} files`);
    console.log(`📊 Final usage: ${endUsage?.percentage_used || 0}%`);
    
    return totalDeleted;
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    throw error;
  }
};

// ❌ DELETE INCOMPLETE APPLICATIONS AFTER 7 DAYS
const cleanIncompleteApplications = async () => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - CLEANUP_SETTINGS.incompleteAppDays);
  
  console.log(`🗑️ Cleaning incomplete applications older than ${CLEANUP_SETTINGS.incompleteAppDays} days...`);
  
  const incompleteApps = await Application.find({
    status: { $ne: 'Submitted' },
    createdAt: { $lt: cutoffDate }
  });
  
  const filesToDelete = [];
  
  for (const app of incompleteApps) {
    // Collect all media files from dynamic form data
    if (app.dynamicFormData) {
      Object.values(app.dynamicFormData).forEach(value => {
        if (typeof value === 'string' && value.includes('cloudinary.com')) {
          const publicId = extractPublicIdFromUrl(value);
          if (publicId) {
            filesToDelete.push(publicId);
          }
        }
      });
    }
    
    // Delete profile photo if exists
    if (app.profilePhoto) {
      const publicId = extractPublicIdFromUrl(app.profilePhoto);
      if (publicId) {
        filesToDelete.push(publicId);
      }
    }
  }
  
  // Delete files and applications
  if (filesToDelete.length > 0) {
    await batchDeleteFromCloudinary(filesToDelete);
    await Application.deleteMany({
      _id: { $in: incompleteApps.map(app => app._id) }
    });
  }
  
  console.log(`🗑️ Cleaned ${incompleteApps.length} incomplete applications (${filesToDelete.length} files)`);
  return filesToDelete.length;
};

// 👤 DELETE FILES FROM INACTIVE USERS AFTER 60 DAYS
const cleanInactiveUserFiles = async () => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - CLEANUP_SETTINGS.inactiveUserDays);
  
  console.log(`👤 Cleaning files from users inactive for ${CLEANUP_SETTINGS.inactiveUserDays} days...`);
  
  const inactiveUsers = await User.find({
    $or: [
      { lastLogin: { $lt: cutoffDate } },
      { lastLogin: { $exists: false }, createdAt: { $lt: cutoffDate } }
    ]
  });
  
  const filesToDelete = [];
  
  for (const user of inactiveUsers) {
    if (user.profilePhoto) {
      const publicId = extractPublicIdFromUrl(user.profilePhoto);
      if (publicId) {
        filesToDelete.push(publicId);
      }
    }
  }
  
  if (filesToDelete.length > 0) {
    await batchDeleteFromCloudinary(filesToDelete);
    
    // Clear profile photos from inactive users (don't delete users)
    await User.updateMany(
      { _id: { $in: inactiveUsers.map(u => u._id) } },
      { $unset: { profilePhoto: "" } }
    );
  }
  
  console.log(`👤 Cleaned ${inactiveUsers.length} inactive users (${filesToDelete.length} files)`);
  return filesToDelete.length;
};

// 🔗 DELETE ORPHANED FILES (NOT IN DATABASE)
const cleanOrphanedFiles = async () => {
  console.log('🔗 Cleaning orphaned files...');
  
  try {
    // Get all files from Cloudinary (limited to 500 per request)
    const [cloudinaryImages, cloudinaryVideos] = await Promise.all([
      getCloudinaryResources('image'),
      getCloudinaryResources('video')
    ]);
    
    // Get all URLs from database
    const [users, applications] = await Promise.all([
      User.find({ profilePhoto: { $exists: true } }).select('profilePhoto'),
      Application.find({
        $or: [
          { profilePhoto: { $exists: true } },
          { dynamicFormData: { $exists: true } }
        ]
      }).select('profilePhoto dynamicFormData')
    ]);
    
    const dbPublicIds = new Set();
    
    // Collect all public IDs from database
    users.forEach(user => {
      if (user.profilePhoto) {
        const publicId = extractPublicIdFromUrl(user.profilePhoto);
        if (publicId) dbPublicIds.add(publicId);
      }
    });
    
    applications.forEach(app => {
      if (app.profilePhoto) {
        const publicId = extractPublicIdFromUrl(app.profilePhoto);
        if (publicId) dbPublicIds.add(publicId);
      }
      
      if (app.dynamicFormData) {
        Object.values(app.dynamicFormData).forEach(value => {
          if (typeof value === 'string' && value.includes('cloudinary.com')) {
            const publicId = extractPublicIdFromUrl(value);
            if (publicId) dbPublicIds.add(publicId);
          }
        });
      }
    });
    
    // Find orphaned files
    const orphanedImages = cloudinaryImages.filter(id => !dbPublicIds.has(id));
    const orphanedVideos = cloudinaryVideos.filter(id => !dbPublicIds.has(id));
    
    let deletedCount = 0;
    
    if (orphanedImages.length > 0) {
      await batchDeleteFromCloudinary(orphanedImages, 'image');
      deletedCount += orphanedImages.length;
    }
    
    if (orphanedVideos.length > 0) {
      await batchDeleteFromCloudinary(orphanedVideos, 'video');
      deletedCount += orphanedVideos.length;
    }
    
    console.log(`🔗 Cleaned ${deletedCount} orphaned files`);
    return deletedCount;
  } catch (error) {
    console.error('❌ Orphaned file cleanup failed:', error);
    return 0;
  }
};

// 📁 GET CLOUDINARY RESOURCES
const getCloudinaryResources = async (resourceType = 'image') => {
  try {
    const resources = await cloudinary.api.resources({
      resource_type: resourceType,
      type: 'upload',
      max_results: 500, // Cloudinary limit per request
    });
    
    return resources.resources.map(resource => resource.public_id);
  } catch (error) {
    console.error(`❌ Failed to get ${resourceType} resources:`, error);
    return [];
  }
};

// 🗑️ BATCH DELETE FROM CLOUDINARY
const batchDeleteFromCloudinary = async (publicIds, resourceType = 'image') => {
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

// 🚨 EMERGENCY CLEANUP AT 90% USAGE
export const emergencyCleanup = async () => {
  console.log('🚨 EMERGENCY CLEANUP TRIGGERED');
  
  // More aggressive cleanup - reduce timeouts
  const originalSettings = { ...CLEANUP_SETTINGS };
  
  CLEANUP_SETTINGS.incompleteAppDays = 5;  // More aggressive (from 10 to 5)
  CLEANUP_SETTINGS.inactiveUserDays = 60;  // More aggressive (from 90 to 60)
  CLEANUP_SETTINGS.tempFileDays = 1;       // More aggressive
  
  const deleted = await performCleanup();
  
  // Restore original settings
  Object.assign(CLEANUP_SETTINGS, originalSettings);
  
  return deleted;
};

// ⏰ START CLEANUP SCHEDULER
export const startCleanupSchedule = () => {
  console.log('⏰ Starting cleanup scheduler...');
  
  // 📅 DAILY CLEANUP AT 2 AM
  cron.schedule('0 2 * * *', async () => {
    console.log('🕐 Daily cleanup starting...');
    try {
      await performCleanup();
    } catch (error) {
      console.error('❌ Daily cleanup failed:', error);
    }
  });
  
  // 🚨 CHECK FOR EMERGENCY CLEANUP EVERY HOUR
  cron.schedule('0 * * * *', async () => {
    try {
      const usage = await getCloudinaryUsage();
      if (usage && usage.percentage_used > 90) {
        console.log('🚨 Usage over 90% - triggering emergency cleanup');
        await emergencyCleanup();
      }
    } catch (error) {
      console.error('❌ Usage check failed:', error);
    }
  });
  
  console.log('✅ Cleanup scheduler started successfully');
  console.log('📅 Daily cleanup: 2:00 AM');
  console.log('🚨 Emergency cleanup: When usage > 90%');
};

// 🔧 MANUAL CLEANUP ENDPOINT
export const manualCleanup = async (req, res) => {
  try {
    console.log('🔧 Manual cleanup triggered by admin');
    const deletedCount = await performCleanup();
    
    res.json({
      success: true,
      message: `Cleanup completed. Deleted ${deletedCount} files.`,
      deletedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};