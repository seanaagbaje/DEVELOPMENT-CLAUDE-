"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  Save,
  Edit3,
  X,
  Check,
  Instagram,
  Twitter,
  Linkedin,
  Facebook,
  ArrowLeftCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { updateUserProfile, getDynamicFormData, saveDynamicFormData, uploadProfilePhoto } from "../../services/api";

const PersonalInfo = () => {
  const navigate = useNavigate();
  const { user, token, userId, login: updateUserInContext } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    profilePhoto: null,
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    },
    bio: "",
    socialMedia: {
      twitter: "",
      instagram: "",
      linkedin: "",
      facebook: "",
    },
  });

  // Remove application fetching and use user data directly
  useEffect(() => {
    const fetchData = async () => {
      if (user && userId && token) {
        try {
          // Fetch application data which contains bio, socialMedia, etc.
          const appData = await getDynamicFormData(userId, token);

          // Combine data from user context and application form data
          setFormData({
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email || "",
            phone: user.phone || "",
            profilePhoto: user.profilePhoto || null,
            address: user.address || { street: "", city: "", state: "", postalCode: "", country: "" },
            bio: appData.formData?.bio || "",
            socialMedia: appData.formData?.socialMedia || { twitter: "", instagram: "", linkedin: "", facebook: "" }
          });

          setProfilePhoto(user.profilePhoto || null);
        } catch (error) {
          console.error("Failed to load personal information:", error);
          toast.error("Could not load your information.");
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchData();
  }, [user, userId, token]);

  const handleInputChange = (field, value) => {
    const keys = field.split('.');
    if (keys.length > 1) {
      setFormData(prev => ({
        ...prev,
        [keys[0]]: {
          ...prev[keys[0]],
          [keys[1]]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const formatAddress = (address) => {
    if (!address || typeof address !== "object") return "Not provided";
    return [
      address.street,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Create a temporary URL for instant preview
      const previewUrl = URL.createObjectURL(file);
      setProfilePhoto(previewUrl);

      try {
        setIsLoading(true);
        // Send the raw file object to the API function
        await uploadProfilePhoto(file, token);

        // Refresh context to get the new Cloudinary URL from the server
        await updateUserInContext(token, userId);
        toast.success("Profile photo updated!");
      } catch (error) {
        toast.error("Failed to upload photo.");
        console.error(error);
        // Revert to old photo if upload fails
        setProfilePhoto(user?.profilePhoto || null);
      } finally {
        setIsLoading(false);
        // Clean up the temporary URL
        URL.revokeObjectURL(previewUrl);
      }
    }
  };
  const handleSave = async () => {
    setIsLoading(true);
    try {
      // 1. Separate the data into two distinct payloads.
      const coreUserData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        // --- FIX: Include the profilePhoto in the user data payload ---
        profilePhoto: profilePhoto,
      };

      const applicationProfileData = {
        bio: formData.bio,
        socialMedia: formData.socialMedia,
      };

      // 2. Call both APIs with the CORRECT arguments.
      await Promise.all([
        // Pass only the user data and the token
        updateUserProfile(coreUserData, token),
        // Pass the userId, application data, and the token
        saveDynamicFormData(userId, applicationProfileData, token)
      ]);

      // 3. Refresh the user context to show the changes immediately.
      await updateUserInContext(token, userId);

      toast.success("Profile updated successfully!");
      setIsEditing(false);

    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original user data
    setFormData({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      profilePhoto: user?.profilePhoto || null,
      address: user?.address || {},
      bio: user?.bio || "",
      socialMedia: {
        twitter: user?.socialMedia?.twitter || "",
        instagram: user?.socialMedia?.instagram || "",
        linkedin: user?.socialMedia?.linkedin || "",
        facebook: user?.socialMedia?.facebook || "",
      },
    });
    setIsEditing(false);
  };

  const getSocialIcon = (platform) => {
    switch (platform) {
      case "twitter":
        return <Twitter className="w-5 h-5" />;
      case "instagram":
        return <Instagram className="w-5 h-5" />;
      case "linkedin":
        return <Linkedin className="w-5 h-5" />;
      case "facebook":
        return <Facebook className="w-5 h-5" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg"
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 md:hidden">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg"
          alt="Mobile Background"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative z-10 min-h-screen p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Personal Information
            </h1>
            <p className="text-gray-300 text-base md:text-lg">
              Manage your personal details and profile
            </p>
          </div>

          {/* Edit Button */}
          <div className="flex justify-end mb-6">
            {isEditing ? (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-white transition-colors flex items-center text-sm md:text-base"
                >
                  <X className="w-4 h-4 md:w-5 md:h-5 mr-1 md:mr-2" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center text-sm md:text-base disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1 md:mr-2" />
                  ) : (
                    <Save className="w-4 h-4 md:w-5 md:h-5 mr-1 md:mr-2" />
                  )}
                  Save Changes
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center text-sm md:text-base"
              >
                <Edit3 className="w-4 h-4 md:w-5 md:h-5 mr-1 md:mr-2" />
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Photo Section */}
          <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <Camera className="w-6 h-6 mr-3" />
              Profile Photo
            </h2>

            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt="Profile"
                    className="w-24 h-24 object-cover rounded-full"
                  />
                ) : (
                  <User className="w-12 h-12 text-white" />
                )}
              </div>

              <div>
                <h3 className="text-white font-semibold mb-2">
                  {formData.firstName} {formData.lastName}
                </h3>
                <p className="text-gray-400 text-sm mb-3">
                  {formData.profilePhoto ? "Uploaded" : "Not uploaded"}
                </p>
                {isEditing && (
                  <label className="text-blue-400 hover:text-blue-300 text-sm cursor-pointer">
                    Update Photo
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <User className="w-6 h-6 mr-3" />
              Basic Information
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  First Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) =>
                      handleInputChange("firstName", e.target.value)
                    }
                    className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your first name"
                  />
                ) : (
                  <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white">
                    {formData.firstName || "Not provided"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Last Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) =>
                      handleInputChange("lastName", e.target.value)
                    }
                    className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your last name"
                  />
                ) : (
                  <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white">
                    {formData.lastName || "Not provided"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your email"
                  />
                ) : (
                  <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white">
                    {formData.email || "Not provided"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your phone number"
                  />
                ) : (
                  <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white">
                    {formData.phone || "Not provided"}
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Address
                </label>
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                    <input
                      type="text"
                      value={formData.address.street || ""}
                      onChange={(e) =>
                        handleInputChange("address.street", e.target.value)
                      }
                      className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white "
                      placeholder="Street"
                    />
                    <input
                      type="text"
                      value={formData.address.city || ""}
                      onChange={(e) =>
                        handleInputChange("address.city", e.target.value)
                      }
                      className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white"
                      placeholder="City"
                    />
                    <input
                      type="text"
                      value={formData.address.state || ""}
                      onChange={(e) =>
                        handleInputChange("address.state", e.target.value)
                      }
                      className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white"
                      placeholder="State"
                    />
                    <input
                      type="text"
                      value={formData.address.postalCode || ""}
                      onChange={(e) =>
                        handleInputChange("address.postalCode", e.target.value)
                      }
                      className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white "
                      placeholder="Postal Code"
                    />
                    <input
                      type="text"
                      value={formData.address.country || ""}
                      onChange={(e) =>
                        handleInputChange("address.country", e.target.value)
                      }
                      className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white "
                      placeholder="Country"
                    />
                  </div>
                ) : (
                  <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white">
                    {formatAddress(formData.address)}
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Bio Section */}
          <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Bio</h2>

            {isEditing ? (
              <textarea
                value={formData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Tell us about yourself..."
              />
            ) : (
              <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white min-h-[100px]">
                {formData.bio || "No bio provided"}
              </div>
            )}
          </div>

          {/* Social Media Links */}
          <div className="bg-gray-800 bg-opacity-30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-6">Social Media</h2>

            <div className="grid md:grid-cols-2 gap-6">
              {Object.entries(formData.socialMedia).map(([platform, value]) => (
                <div key={platform}>
                  <label className="block text-gray-300 text-sm font-medium mb-2 capitalize">
                    {getSocialIcon(platform)}
                    <span className="ml-2">{platform}</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      value={value}
                      onChange={(e) =>
                        handleInputChange(
                          `socialMedia.${platform}`,
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`Enter your ${platform} URL`}
                    />
                  ) : (
                    <div className="w-full px-4 py-3 bg-gray-700 bg-opacity-30 border border-gray-600 rounded-lg text-white">
                      {value ? (
                        <a
                          href={value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 break-all"
                        >
                          {value}
                        </a>
                      ) : (
                        "Not provided"
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalInfo;
