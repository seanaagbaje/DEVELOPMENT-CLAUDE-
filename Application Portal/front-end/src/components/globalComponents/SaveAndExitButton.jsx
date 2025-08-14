import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { saveDynamicFormData } from '../../services/api';
import { toast } from 'react-toastify';

const SaveAndExitButton = ({ formData, userId, token, currentStep }) => {
  const [isSaving, setIsSaving] = useState(false);

  // --- THIS IS THE KEY ---
  // Get the single, authoritative `logout` function from the context.
  // Do NOT import or use `useNavigate` here.
  const { logout } = useAuth();

  const handleSaveAndLogout = async () => {
    setIsSaving(true);
    try {
      // 1. Save the user's current progress.
      const dataToSave = {
        ...formData,
        _lastCompletedStep: currentStep,
        _lastSavedAt: new Date().toISOString()
      };
      await saveDynamicFormData(userId, dataToSave, token);
      toast.success('Progress saved successfully.');

      // 2. Call the master logout function.
      // This function will handle clearing state AND the external redirect.
      logout();

    } catch (error) {
      console.error('Error during save and exit:', error);
      toast.error('Failed to save progress. Logging out anyway.');

      // Even if saving fails, still log the user out using the master function.
      logout();
    }
    // No need to set isSaving to false, as the page will be redirected away.
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={handleSaveAndLogout}
        disabled={isSaving}
        className="flex items-center px-4 py-2 text-red-400 border border-red-600 rounded-lg hover:bg-red-600 hover:bg-opacity-20 transition-colors disabled:opacity-50"
      >
        <LogOut className="w-4 h-4 mr-2" />
        {isSaving ? 'Saving...' : 'Logout'}
      </button>
    </div>
  );
};

export default SaveAndExitButton;
