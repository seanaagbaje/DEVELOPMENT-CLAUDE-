import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader } from 'lucide-react';
import { toast } from 'react-toastify';
import { uploadApplicationImage, uploadApplicationProfilePhoto } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const ImageUploader = ({
  questionId,
  applicationId,
  value,
  onChange,
  hasError,
  isProfilePhoto = false,
  placeholder = "Click to upload an image or drag and drop"
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  const { token } = useAuth();
  const fileInputRef = useRef(null);

  const handleFileSelect = async (file) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size must be less than 10MB.');
      return;
    }

    await uploadImage(file);
  };

  const uploadImage = async (file) => {
    if (!applicationId || !token) {
      toast.error("Missing required information for upload.");
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      let response;
      if (isProfilePhoto) {
        response = await uploadApplicationProfilePhoto(file, applicationId, token);
        onChange(response.profilePhoto);
      } else {
        if (!questionId) {
          toast.error("Question ID is required for form uploads.");
          return;
        }
        response = await uploadApplicationImage(file, questionId, applicationId, token);
        onChange(response.imageUrl);
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

      toast.success("Image uploaded successfully!");

    } catch (error) {
      console.error("Image upload error:", error);
      toast.error("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemoveImage = () => {
    onChange('');
  };

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  const hasImage = value && typeof value === 'string' && value.length > 0;

  return (
    <div className="space-y-4">
      {/* Image Display/Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg overflow-hidden transition-all duration-200 ${dragOver
          ? 'border-blue-500 bg-blue-500 bg-opacity-10'
          : hasError
            ? 'border-red-500'
            : 'border-gray-600 hover:border-gray-500'
          } ${!hasImage ? 'cursor-pointer' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={!hasImage ? handleClick : undefined}
      >
        {hasImage ? (
          <div className="relative">
            <img
              src={value}
              alt="Uploaded content"
              className="w-full h-64 object-cover"
            />
            {!isUploading && (
              <button
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Upload Progress Overlay */}
            {isUploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center">
                <Loader className="w-8 h-8 text-white mb-4 animate-spin" />
                <div className="w-48 bg-gray-700 rounded-full h-2 mb-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-white text-sm">Uploading... {uploadProgress}%</p>
              </div>
            )}
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-gray-400 p-6">
            <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-center mb-2">{placeholder}</p>
            <p className="text-sm text-gray-500">Supports: JPG, PNG, GIF (max 10MB)</p>

            {isUploading && (
              <div className="mt-4 w-48">
                <div className="bg-gray-700 rounded-full h-2 mb-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-white text-sm text-center">Uploading... {uploadProgress}%</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
        disabled={isUploading}
      />

      {/* Manual Upload Button */}
      {!hasImage && !isUploading && (
        <button
          onClick={handleClick}
          className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Upload className="w-5 h-5 mr-2" />
          Choose Image
        </button>
      )}

      {/* URL Input Alternative */}
      <div className="text-center text-gray-400 text-sm">or</div>
      <input
        type="url"
        placeholder="Paste image URL here"
        value={typeof value === 'string' && value.startsWith('http') && !value.includes('cloudinary.com') ? value : ''}
        onChange={(e) => {
          const url = e.target.value;
          onChange(url);
        }}
        className={`w-full bg-black bg-opacity-0 border rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none transition-colors ${hasError ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'
          }`}
        disabled={isUploading}
      />

      {hasError && <p className="text-red-500 text-sm">{hasError}</p>}
    </div>
  );
};

export default ImageUploader;

