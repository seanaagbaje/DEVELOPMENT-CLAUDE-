import React, { useState } from 'react';
import { User, Upload, Loader, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { uploadApplicationImage } from '../../services/api'; // We can reuse the same API endpoint

const ProfilePhotoUploader = ({ questionId, applicationId, value, onChange, hasError }) => {
  const [isUploading, setIsUploading] = useState(false);
  const { token } = useAuth();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB limit for profile photos
      toast.error('Image size must be less than 5MB.');
      return;
    }

    setIsUploading(true);
    try {
      // The backend endpoint is the same, it just handles image uploads.
      // The frontend component dictates the UI/UX.
      const response = await uploadApplicationImage(file, questionId, applicationId, token);
      onChange(response.imageUrl); // Update the form state with the new URL
      toast.success("Profile photo uploaded!");
    } catch (error) {
      console.error("Profile photo upload error:", error);
      toast.error("Failed to upload photo. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex items-center space-x-6">
      <div className="relative">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden">
          {value ? (
            <img src={value} alt="Profile Preview" className="w-full h-full object-cover" />
          ) : (
            <User className="w-12 h-12 text-white" />
          )}
        </div>
        {isUploading && (
          <div className="absolute inset-0 bg-black bg-opacity-60 rounded-full flex items-center justify-center">
            <Loader className="w-8 h-8 text-white animate-spin" />
          </div>
        )}
      </div>
      <div>
        <label className="flex items-center px-4 py-2 bg-gray-700 text-white rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
          <Upload className="w-4 h-4 mr-2" />
          {isUploading ? "Uploading..." : "Upload Photo"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploading}
          />
        </label>
        <p className="text-gray-400 text-sm mt-2">JPG, PNG, GIF (max 5MB)</p>
        {hasError && <p className="text-red-500 text-sm mt-1">{hasError}</p>}
      </div>
    </div>
  );
};

export default ProfilePhotoUploader;
