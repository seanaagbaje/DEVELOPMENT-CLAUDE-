import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import { DashboardLayout, CardLayout } from "../Layout";
import {
  Plus, Trash2, ArrowUp, ArrowDown, Save, X,
  ChevronDown, ChevronUp, List,
} from "lucide-react";
import {
  getFormStructure, createFormStep, updateFormStep,
  deleteFormStep, createFormQuestion, updateFormQuestion,
  deleteFormQuestion
} from "../../services/adminApi";
import { toast } from "react-toastify";

const FormBuilder = () => {
  const navigate = useNavigate();
  const { token } = useAdminAuth();
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedStep, setExpandedStep] = useState(null);
  const [newStepTitle, setNewStepTitle] = useState("");

  // Local editing states - separate from server data
  const [editingSteps, setEditingSteps] = useState({});
  const [editingQuestions, setEditingQuestions] = useState({});
  const [newQuestions, setNewQuestions] = useState({}); // For unsaved new questions
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(new Set());

  // Fetch form steps and questions
  const fetchFormStructure = async () => {
    try {
      setLoading(true);
      const formStructure = await getFormStructure(token);
      setSteps(formStructure);

      // Initialize editing states with server data
      const stepEdits = {};
      const questionEdits = {};

      formStructure.forEach(step => {
        stepEdits[step._id] = {
          title: step.title,
          description: step.description || ""
        };

        step.questions.forEach(question => {
          questionEdits[question._id] = {
            question: question.question,
            type: question.type,
            options: question.options || [],
            required: question.required
          };
        });
      });

      setEditingSteps(stepEdits);
      setEditingQuestions(questionEdits);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching form structure:", error);
      toast.error("Failed to load form structure");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchFormStructure();
    }
  }, [token]);

  // Handle step field changes (local only)
  const handleStepChange = (stepId, field, value) => {
    setEditingSteps(prev => ({
      ...prev,
      [stepId]: {
        ...prev[stepId],
        [field]: value
      }
    }));

    // Mark as having unsaved changes
    setHasUnsavedChanges(prev => new Set(prev).add(stepId));
  };

  // Handle question field changes (local only)
  const handleQuestionChange = (questionId, field, value) => {
    // Check if this is a new question or existing one
    if (newQuestions[questionId]) {
      setNewQuestions(prev => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          [field]: value
        }
      }));
    } else {
      setEditingQuestions(prev => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          [field]: value
        }
      }));
    }

    // Mark as having unsaved changes
    setHasUnsavedChanges(prev => new Set(prev).add(questionId));
  };

  // Handle options change for radio/checkbox questions
  const handleOptionsChange = (questionId, optionsText) => {
    const options = optionsText.split('\n').filter(opt => opt.trim() !== '');
    handleQuestionChange(questionId, 'options', options);
  };

  // Save step changes
  const handleSaveStep = async (stepId) => {
    try {
      const updates = editingSteps[stepId];
      const updatedStep = await updateFormStep(stepId, updates, token);

      // Update the main steps state
      setSteps(prevSteps =>
        prevSteps.map(step =>
          step._id === stepId ? { ...step, ...updatedStep } : step
        )
      );

      // Remove from unsaved changes
      setHasUnsavedChanges(prev => {
        const newSet = new Set(prev);
        newSet.delete(stepId);
        return newSet;
      });

      toast.success("Step saved successfully");
    } catch (error) {
      console.error("Error saving step:", error);
      toast.error("Failed to save step");
    }
  };

  // Save question changes
  const handleSaveQuestion = async (questionId) => {
    try {
      // Check if this is a new question
      if (newQuestions[questionId]) {
        const questionData = newQuestions[questionId];
        const createdQuestion = await createFormQuestion(questionData, token);

        // Add to steps
        setSteps(prevSteps =>
          prevSteps.map(step =>
            step._id === questionData.step
              ? { ...step, questions: [...step.questions, createdQuestion] }
              : step
          )
        );

        // Move from new questions to editing questions
        setEditingQuestions(prev => ({
          ...prev,
          [createdQuestion._id]: {
            question: createdQuestion.question,
            type: createdQuestion.type,
            options: createdQuestion.options || [],
            required: createdQuestion.required
          }
        }));

        // Remove from new questions
        setNewQuestions(prev => {
          const newState = { ...prev };
          delete newState[questionId];
          return newState;
        });

        toast.success("Question created successfully");
      } else {
        // Update existing question
        const updates = editingQuestions[questionId];
        const updatedQuestion = await updateFormQuestion(questionId, updates, token);

        // Update the main steps state
        setSteps(prevSteps =>
          prevSteps.map(step => ({
            ...step,
            questions: step.questions.map(q =>
              q._id === questionId ? { ...q, ...updatedQuestion } : q
            )
          }))
        );

        toast.success("Question saved successfully");
      }

      // Remove from unsaved changes
      setHasUnsavedChanges(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });

    } catch (error) {
      console.error("Error saving question:", error);
      toast.error("Failed to save question");
    }
  };

  // Cancel step changes
  const handleCancelStepChanges = (stepId) => {
    const originalStep = steps.find(s => s._id === stepId);
    setEditingSteps(prev => ({
      ...prev,
      [stepId]: {
        title: originalStep.title,
        description: originalStep.description || ""
      }
    }));

    // Remove from unsaved changes
    setHasUnsavedChanges(prev => {
      const newSet = new Set(prev);
      newSet.delete(stepId);
      return newSet;
    });
  };

  // Cancel question changes
  const handleCancelQuestionChanges = (questionId) => {
    // Check if this is a new question
    if (newQuestions[questionId]) {
      // Remove the new question entirely
      setNewQuestions(prev => {
        const newState = { ...prev };
        delete newState[questionId];
        return newState;
      });
    } else {
      // Revert to original question data
      const originalQuestion = steps
        .flatMap(s => s.questions)
        .find(q => q._id === questionId);

      if (originalQuestion) {
        setEditingQuestions(prev => ({
          ...prev,
          [questionId]: {
            question: originalQuestion.question,
            type: originalQuestion.type,
            options: originalQuestion.options || [],
            required: originalQuestion.required
          }
        }));
      }
    }

    // Remove from unsaved changes
    setHasUnsavedChanges(prev => {
      const newSet = new Set(prev);
      newSet.delete(questionId);
      return newSet;
    });
  };

  // Create new step
  const handleCreateStep = async () => {
    if (!newStepTitle.trim()) {
      toast.error("Please enter a step title");
      return;
    }

    try {
      const newStep = await createFormStep({
        title: newStepTitle.trim(),
        order: steps.length + 1
      }, token);

      // Add to steps
      setSteps([...steps, { ...newStep, questions: [] }]);

      // Add to editing state
      setEditingSteps(prev => ({
        ...prev,
        [newStep._id]: {
          title: newStep.title,
          description: newStep.description || ""
        }
      }));

      setNewStepTitle("");
      toast.success("Step created successfully");
    } catch (error) {
      console.error("Error creating step:", error);
      toast.error("Failed to create step");
    }
  };

  // Delete step
  const handleDeleteStep = async (stepId) => {
    if (!window.confirm("Delete this step and all its questions?")) return;

    try {
      await deleteFormStep(stepId, token);
      setSteps(steps.filter(step => step._id !== stepId));

      // Clean up editing states
      setEditingSteps(prev => {
        const newState = { ...prev };
        delete newState[stepId];
        return newState;
      });

      // Remove from unsaved changes
      setHasUnsavedChanges(prev => {
        const newSet = new Set(prev);
        newSet.delete(stepId);
        return newSet;
      });

      if (expandedStep === stepId) setExpandedStep(null);
      toast.success("Step deleted successfully");
    } catch (error) {
      console.error("Error deleting step:", error);
      toast.error("Failed to delete step");
    }
  };

  // Add new question (local only, not saved to server yet)
  const handleAddQuestion = (stepId) => {
    const tempId = `temp_${Date.now()}_${Math.random()}`;
    const step = steps.find(s => s._id === stepId);

    setNewQuestions(prev => ({
      ...prev,
      [tempId]: {
        step: stepId,
        question: "",
        type: "text",
        options: [],
        required: false,
        order: step.questions.length + Object.keys(newQuestions).filter(id =>
          newQuestions[id].step === stepId
        ).length + 1
      }
    }));

    // Mark as having unsaved changes
    setHasUnsavedChanges(prev => new Set(prev).add(tempId));
  };

  // Delete question
  const handleDeleteQuestion = async (stepId, questionId) => {
    // Check if this is a new unsaved question
    if (newQuestions[questionId]) {
      setNewQuestions(prev => {
        const newState = { ...prev };
        delete newState[questionId];
        return newState;
      });

      setHasUnsavedChanges(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });

      return;
    }

    // Delete existing question
    if (!window.confirm("Delete this question?")) return;

    try {
      await deleteFormQuestion(questionId, token);
      setSteps(steps.map(step =>
        step._id === stepId
          ? {
            ...step,
            questions: step.questions.filter(q => q._id !== questionId)
          }
          : step
      ));

      // Clean up editing state
      setEditingQuestions(prev => {
        const newState = { ...prev };
        delete newState[questionId];
        return newState;
      });

      setHasUnsavedChanges(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });

      toast.success("Question deleted successfully");
    } catch (error) {
      console.error("Error deleting question:", error);
      toast.error("Failed to delete question");
    }
  };

  // Move step order
  const moveStep = async (stepId, direction) => {
    const stepIndex = steps.findIndex(s => s._id === stepId);
    if ((direction === "up" && stepIndex === 0) ||
      (direction === "down" && stepIndex === steps.length - 1)) {
      return;
    }

    const newIndex = direction === "up" ? stepIndex - 1 : stepIndex + 1;
    const newSteps = [...steps];
    [newSteps[stepIndex], newSteps[newIndex]] = [newSteps[newIndex], newSteps[stepIndex]];

    // Update orders
    const updatedSteps = newSteps.map((step, index) => ({
      ...step,
      order: index + 1
    }));

    try {
      // Send bulk update
      await Promise.all(
        updatedSteps.map(step =>
          updateFormStep(step._id, { order: step.order }, token)
        )
      );

      setSteps(updatedSteps);
      toast.success("Step order updated");
    } catch (error) {
      console.error("Error moving step:", error);
      toast.error("Failed to move step");
    }
  };

  // Move question order
  const moveQuestion = async (stepId, questionId, direction) => {
    const step = steps.find(s => s._id === stepId);
    const questionIndex = step.questions.findIndex(q => q._id === questionId);

    if ((direction === "up" && questionIndex === 0) ||
      (direction === "down" && questionIndex === step.questions.length - 1)) {
      return;
    }

    const newIndex = direction === "up" ? questionIndex - 1 : questionIndex + 1;
    const newQuestions = [...step.questions];
    [newQuestions[questionIndex], newQuestions[newIndex]] =
      [newQuestions[newIndex], newQuestions[questionIndex]];

    // Update orders
    const updatedQuestions = newQuestions.map((q, index) => ({
      ...q,
      order: index + 1
    }));

    try {
      // Send bulk update
      await Promise.all(
        updatedQuestions.map(q =>
          updateFormQuestion(q._id, { order: q.order }, token)
        )
      );

      setSteps(steps.map(s =>
        s._id === stepId ? { ...s, questions: updatedQuestions } : s
      ));
      toast.success("Question order updated");
    } catch (error) {
      console.error("Error moving question:", error);
      toast.error("Failed to move question");
    }
  };

  // Toggle step expansion
  const toggleStep = (stepId) => {
    setExpandedStep(expandedStep === stepId ? null : stepId);
  };

  // Get all questions for a step (including new unsaved ones)
  const getStepQuestions = (stepId) => {
    const existingQuestions = steps.find(s => s._id === stepId)?.questions || [];
    const newStepQuestions = Object.entries(newQuestions)
      .filter(([_, question]) => question.step === stepId)
      .map(([id, question]) => ({ ...question, _id: id, isNew: true }));

    return [...existingQuestions, ...newStepQuestions];
  };

  const sidebar = (
    <>
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mr-4">
            <List className="w-10 h-10 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Form Builder</h2>
            <p className="text-purple-400">Manage application steps</p>
          </div>
        </div>
      </div>

      <nav className="space-y-2 mb-8">
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center p-3 rounded-lg bg-gray-700 bg-opacity-30 hover:bg-opacity-50 transition-colors text-white w-full"
        >
          <span>← Back to Dashboard</span>
        </button>
        <button
          onClick={() => navigate("/admin/form-builder")}
          className="flex items-center p-3 rounded-lg bg-cyan-600 bg-opacity-50 text-white w-full"
        >
          <List className="w-5 h-5 mr-3" />
          <span> All Form Question</span>
        </button>
      </nav>

      {/* Unsaved changes indicator */}
      {hasUnsavedChanges.size > 0 && (
        <div className="bg-yellow-900 bg-opacity-30 border border-yellow-600 rounded-lg p-3 mb-4">
          <p className="text-yellow-300 text-sm">
            {hasUnsavedChanges.size} unsaved change{hasUnsavedChanges.size > 1 ? 's' : ''}
          </p>
          <p className="text-yellow-400 text-xs mt-1">
            Click save buttons to save changes
          </p>
        </div>
      )}
    </>
  );

  if (loading) {
    return (
      <DashboardLayout sidebar={sidebar}>
        <div className="p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white"></div>
          <p className="text-white ml-4">Loading form structure...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout sidebar={sidebar}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">Application Form Builder</h1>

          {/* Add new step section */}
          <CardLayout className="mb-6">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateStep();
                  }
                }}
                placeholder="Enter new step title"
                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleCreateStep}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Step
              </button>
            </div>
          </CardLayout>

          {/* Steps list */}
          {steps.length === 0 ? (
            <CardLayout>
              <div className="text-center py-12">
                <List className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No steps created yet</p>
                <p className="text-gray-500">Add your first step to get started</p>
              </div>
            </CardLayout>
          ) : (
            <div className="space-y-4">
              {steps.map((step) => (
                <CardLayout key={step._id}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <button
                        onClick={() => moveStep(step._id, "up")}
                        disabled={step.order === 1}
                        className={`p-1 rounded ${step.order === 1 ? "opacity-30" : "hover:bg-gray-700"}`}
                      >
                        <ArrowUp className="w-4 h-4 text-white bg-transparent" />
                      </button>
                      <button
                        onClick={() => moveStep(step._id, "down")}
                        disabled={step.order === steps.length}
                        className={`p-1 rounded ${step.order === steps.length ? "opacity-30" : "hover:bg-gray-700"}`}
                      >
                        <ArrowDown className="w-4 h-4 text-white bg-transparent" />
                      </button>
                      <div className="flex-1">
                        <input
                          type="text"
                          value={editingSteps[step._id]?.title || ""}
                          onChange={(e) => handleStepChange(step._id, 'title', e.target.value)}
                          className="text-xl font-bold text-white bg-transparent border-b border-transparent hover:border-gray-600 focus:border-blue-500 focus:outline-none w-full"
                          placeholder="Step title"
                        />
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {hasUnsavedChanges.has(step._id) && (
                        <>
                          <button
                            onClick={() => handleSaveStep(step._id)}
                            className="p-2 text-green-400 hover:text-green-300"
                            title="Save changes"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleCancelStepChanges(step._id)}
                            className="p-2 text-red-400 hover:text-red-300"
                            title="Cancel changes"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => toggleStep(step._id)}
                        className="p-2 text-gray-400 hover:text-white"
                      >
                        {expandedStep === step._id ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteStep(step._id)}
                        className="p-2 text-red-500 hover:bg-red-500 hover:bg-opacity-20 rounded-full"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {expandedStep === step._id && (
                    <div className="mt-4">
                      <div className="mb-4">
                        <textarea
                          value={editingSteps[step._id]?.description || ""}
                          onChange={(e) => handleStepChange(step._id, 'description', e.target.value)}
                          placeholder="Step description (optional)"
                          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
                          rows={2}
                        />
                      </div>

                      <div className="border-t border-gray-700 pt-4">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="font-medium text-white">Questions</h3>
                          <button
                            onClick={() => handleAddQuestion(step._id)}
                            className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Question
                          </button>
                        </div>

                        {getStepQuestions(step._id).length === 0 ? (
                          <div className="text-center py-6 text-gray-400">
                            No questions added yet
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {getStepQuestions(step._id).map((question) => {
                              const isNew = question.isNew;
                              const questionData = isNew
                                ? newQuestions[question._id]
                                : editingQuestions[question._id];

                              return (
                                <div key={question._id} className={`bg-gray-800 rounded-lg p-4 ${isNew ? 'border-2 border-green-500 border-opacity-50' : ''}`}>
                                  {isNew && (
                                    <div className="mb-2 text-green-400 text-sm font-medium">
                                      New Question (not saved yet)
                                    </div>
                                  )}

                                  <div className="flex justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                      {!isNew && (
                                        <>
                                          <button
                                            onClick={() => moveQuestion(step._id, question._id, "up")}
                                            disabled={question.order === 1}
                                            className={`p-1 ${question.order === 1 ? " opacity-30" : "hover:bg-gray-700"}`}
                                          >
                                            <ArrowUp className="w-4 h-4 text-white bg-transparent" />
                                          </button>
                                          <button
                                            onClick={() => moveQuestion(step._id, question._id, "down")}
                                            disabled={question.order === step.questions.length}
                                            className={`p-1 ${question.order === step.questions.length ? "opacity-30" : "hover:bg-gray-700"}`}
                                          >
                                            <ArrowDown className="w-4 h-4 text-white bg-transparent" />
                                          </button>
                                        </>
                                      )}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      {hasUnsavedChanges.has(question._id) && (
                                        <>
                                          <button
                                            onClick={() => handleSaveQuestion(question._id)}
                                            className="p-1 text-green-400 hover:text-green-300"
                                            title="Save question"
                                          >
                                            <Save className="w-4 h-4" />
                                          </button>
                                          <button
                                            onClick={() => handleCancelQuestionChanges(question._id)}
                                            className="p-1 text-red-400 hover:text-red-300"
                                            title="Cancel changes"
                                          >
                                            <X className="w-4 h-4" />
                                          </button>
                                        </>
                                      )}
                                      <button
                                        onClick={() => handleDeleteQuestion(step._id, question._id)}
                                        className="p-1 text-red-500 hover:bg-red-500 hover:bg-opacity-20 rounded-full"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <label className="block text-gray-300 text-sm mb-1">
                                        Question
                                      </label>
                                      <input
                                        type="text"
                                        value={questionData?.question || ""}
                                        onChange={(e) => handleQuestionChange(question._id, 'question', e.target.value)}
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                                        placeholder="Enter question text"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-gray-300 text-sm mb-1">
                                        Type
                                      </label>
                                      <select
                                        value={questionData?.type || "text"}
                                        onChange={(e) => handleQuestionChange(question._id, 'type', e.target.value)}
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                                      >
                                        <option value="text">Text Input</option>
                                        <option value="textarea">Text Area</option>
                                        <option value="radio">Multiple Choice (Single)</option>
                                        <option value="checkbox">Multiple Choice (Multiple)</option>
                                        <option value="video">Video Response</option>
                                        <option value="file">File Upload</option>
                                        <option value="profile-photo">Profile Photo</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <label className="flex items-center">
                                        <input
                                          type="checkbox"
                                          checked={questionData?.required || false}
                                          onChange={(e) => handleQuestionChange(question._id, 'required', e.target.checked)}
                                          className="mr-2"
                                        />
                                        <span className="text-gray-300">Required</span>
                                      </label>
                                    </div>

                                    {["radio", "checkbox"].includes(questionData?.type) && (
                                      <div>
                                        <label className="block text-gray-300 text-sm mb-1">
                                          Options (one per line)
                                        </label>
                                        <textarea
                                          value={questionData?.options?.join("\n") || ""}
                                          onChange={(e) => handleOptionsChange(question._id, e.target.value)}
                                          className="w-full h-24 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
                                          placeholder="Option 1&#10;Option 2&#10;Option 3"
                                        />
                                      </div>
                                    )}

                                    {questionData?.type === "video" && (
                                      <div className="col-span-2 bg-blue-900 bg-opacity-20 p-3 rounded-lg">
                                        <p className="text-blue-300 text-sm">
                                          Video questions will allow applicants to record a video response.
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardLayout>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FormBuilder;