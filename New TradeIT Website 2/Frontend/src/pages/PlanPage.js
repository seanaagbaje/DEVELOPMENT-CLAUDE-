import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Modal,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Fade,
  CircularProgress,
  Zoom
} from "@mui/material";
import { styled } from '@mui/material/styles';
import Header from "../components/Header";
import styles from "./PlanPage.module.css";
import PhoneInput from 'react-phone-input-2';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import 'react-phone-input-2/lib/style.css';
import { Backdrop } from "@mui/material";
import { ChevronRight, TrendingUp, Target, Brain } from "lucide-react";

// Import API configuration
import { API_ENDPOINTS, apiRequest } from '../config/api';

// Enhanced styled components with error states
const StyledFormControl = styled(FormControl)(({ error }) => ({
  marginBottom: '20px', // Further increased spacing
  width: '100%',
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: error ? '#FF5555' : 'rgba(255, 255, 255, 0.2)',
      transition: 'all 0.3s ease',
    },
    '&:hover fieldset': {
      borderColor: error ? '#FF5555' : 'rgba(255, 255, 255, 0.5)',
    },
    '&.Mui-focused fieldset': {
      borderColor: error ? '#FF5555' : '#7B61FF',
      boxShadow: error ? '0 0 8px rgba(255, 85, 85, 0.4)' : '0 0 8px rgba(123, 97, 255, 0.4)',
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? '#FF5555' : 'rgba(255, 255, 255, 0.7)',
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: error ? '#FF5555' : '#7B61FF',
  },
  '& .MuiInputBase-input': {
    color: 'white',
  },
  '& .MuiSelect-icon': {
    color: error ? '#FF5555' : 'rgba(255, 255, 255, 0.7)',
  },
  '& .MuiFormLabel-asterisk': {
    display: 'none',
  },
}));

const StyledTextField = styled(TextField)(({ error }) => ({
  marginBottom: '20px', // Further increased spacing
  width: '100%',
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: error ? '#FF5555' : 'rgba(255, 255, 255, 0.2)',
      transition: 'all 0.3s ease',
    },
    '&:hover fieldset': {
      borderColor: error ? '#FF5555' : 'rgba(255, 255, 255, 0.5)',
    },
    '&.Mui-focused fieldset': {
      borderColor: error ? '#FF5555' : '#7B61FF',
      boxShadow: error ? '0 0 8px rgba(255, 85, 85, 0.4)' : '0 0 8px rgba(123, 97, 255, 0.4)',
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? '#FF5555' : 'rgba(255, 255, 255, 0.7)',
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: error ? '#FF5555' : '#7B61FF',
  },
  '& .MuiInputBase-input': {
    color: 'white',
  },
  '& .MuiFormLabel-asterisk': {
    display: 'none',
  },
}));

// Enhanced phone input wrapper with error state
const StyledPhoneInputWrapper = styled(Box)(({ error }) => ({
  marginBottom: '20px', // Further increased spacing
  width: '100%',
  '& .react-tel-input': {
    width: '100%',
  },
  '& .react-tel-input .form-control': {
    width: '100%',
    height: '56px',
    padding: '16.5px 14px 16.5px 58px',
    backgroundColor: 'transparent',
    border: `1px solid ${error ? '#FF5555' : 'rgba(255, 255, 255, 0.2)'}`,
    borderRadius: '4px',
    color: 'white',
    fontSize: '16px',
    fontFamily: 'inherit',
    transition: 'all 0.3s ease',
    '&:hover': {
      borderColor: error ? '#FF5555' : 'rgba(255, 255, 255, 0.5)',
    },
    '&:focus': {
      borderColor: error ? '#FF5555' : '#7B61FF',
      boxShadow: error ? '0 0 8px rgba(255, 85, 85, 0.4)' : '0 0 8px rgba(123, 97, 255, 0.4)',
      outline: 'none',
    },
    '&::placeholder': {
      color: 'rgba(255, 255, 255, 0.5)',
      opacity: 1,
    },
  },
  '& .react-tel-input .flag-dropdown': {
    backgroundColor: 'transparent',
    border: 'none',
    borderRight: `1px solid ${error ? '#FF5555' : 'rgba(255, 255, 255, 0.1)'}`,
    borderRadius: '4px 0 0 4px',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
  },
  '& .react-tel-input .selected-flag': {
    backgroundColor: 'transparent',
    '&:hover, &:focus': {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
  },
  '& .react-tel-input .flag-dropdown.open .selected-flag': {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  '& .react-tel-input .country-list': {
    backgroundColor: '#292840',
    borderRadius: '10px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    marginTop: '4px',
    color: 'white',
    maxHeight: '300px',
    overflowY: 'auto',
    '&::-webkit-scrollbar': {
      width: '6px',
    },
    '&::-webkit-scrollbar-track': {
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '3px',
    },
    '&::-webkit-scrollbar-thumb': {
      background: 'rgba(123, 97, 255, 0.5)',
      borderRadius: '3px',
      '&:hover': {
        background: 'rgba(123, 97, 255, 0.7)',
      },
    },
  },
  // Style individual country items in the dropdown
  '& .react-tel-input .country-list .country': {
    backgroundColor: 'transparent',
    color: 'white',
    padding: '8px 12px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    '&:hover': {
      backgroundColor: 'rgba(123, 97, 255, 0.2)',
    },
    '&.highlight': {
      backgroundColor: 'rgba(123, 97, 255, 0.3)',
    },
  },
  // Style the country name text
  '& .react-tel-input .country-list .country .country-name': {
    color: 'white',
  },
  // Style the dial code
  '& .react-tel-input .country-list .country .dial-code': {
    color: 'rgba(255, 255, 255, 0.7)',
  },
}));

// Error message component
const ErrorMessage = styled(Typography)(() => ({
  color: '#FF5555',
  fontSize: '12px',
  marginLeft: '14px',
  marginBottom: '28px', // Further increased spacing after error messages
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  minHeight: '16px',
  transition: 'all 0.3s ease',
  '&::before': {
    content: '"⚠"',
    fontSize: '10px',
  },
}));

// Keep all other styled components as they were...
const GlowingBackground = styled(Box)(() => ({
  position: 'absolute',
  width: '400px',
  height: '400px',
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(93, 79, 255, 0.3) 0%, rgba(41, 40, 67, 0) 70%)',
  filter: 'blur(60px)',
  zIndex: 0,
  animation: 'pulse 8s infinite alternate',
  '@keyframes pulse': {
    '0%': {
      opacity: 0.5,
      transform: 'scale(1)',
    },
    '100%': {
      opacity: 0.8,
      transform: 'scale(1.2)',
    },
  },
}));

const FormCard = styled(Box)(() => ({
  background: 'rgba(30, 30, 46, 0.7)',
  backdropFilter: 'blur(12px)',
  borderRadius: '24px',
  boxShadow: '0 15px 35px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(255, 255, 255, 0.05) inset, 0 -1px 2px rgba(0, 0, 0, 0.2) inset',
  overflow: 'hidden',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  transition: 'all 0.3s ease',
  maxWidth: '700px',
  width: '90%',
  margin: '0 auto',
  position: 'relative',
  padding: '32px',
  zIndex: 2,
  '@media (max-width: 600px)': {
    padding: '24px 16px',
    width: '95%',
  },
}));

// Keep all other styled components (StyledCheckboxContainer, etc.) as they were...
const StyledCheckboxContainer = styled(Box)(() => ({
  marginTop: '24px',
  marginBottom: '20px',
  padding: '20px',
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '12px',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
}));

const StyledCheckbox = styled('input')(() => ({
  width: '18px',
  height: '18px',
  marginRight: '12px',
  accentColor: '#7B61FF',
  cursor: 'pointer',
  transform: 'scale(1.1)',
  '&:checked': {
    filter: 'drop-shadow(0 0 3px rgba(123, 97, 255, 0.5))',
  },
}));

const TermsText = styled(Typography)(() => ({
  color: 'rgba(255, 255, 255, 0.8)',
  fontSize: '14px',
  lineHeight: 1.6,
  display: 'flex',
  alignItems: 'flex-start',
  '& a': {
    color: '#7B61FF',
    textDecoration: 'none',
    fontWeight: 500,
    transition: 'all 0.3s ease',
    borderBottom: '1px solid transparent',
    '&:hover': {
      color: '#9F85FF',
      borderBottom: '1px solid #9F85FF',
    },
  },
}));

// Keep all intro styled components as they were...
const IntroOverlay = styled(Box)(() => ({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1300,
  padding: '16px',
  boxSizing: 'border-box',
  overflowY: 'auto',
  '-webkit-overflow-scrolling': 'touch',
  '&::-webkit-scrollbar': {
    display: 'none',
    width: 0,
    height: 0,
  },
  scrollbarWidth: 'none',
  '-ms-overflow-style': 'none',
  '@media (max-width: 768px)': {
    padding: '12px',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 'max(12px, calc(50vh - 300px))',
    paddingBottom: 'max(12px, calc(50vh - 300px))',
  },
}));

const IntroCard = styled(Box)(() => ({
  background: 'rgba(30, 30, 46, 0.95)',
  backdropFilter: 'blur(20px)',
  borderRadius: '30px',
  boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(255, 255, 255, 0.05) inset',
  overflow: 'hidden',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  maxWidth: '800px',
  width: '100%',
  padding: '60px',
  position: 'relative',
  margin: 'auto',
  boxSizing: 'border-box',
  '@media (max-width: 1024px)': {
    maxWidth: '720px',
    padding: '50px 40px',
    borderRadius: '25px',
  },
  '@media (max-width: 768px)': {
    maxWidth: '100%',
    padding: '40px 30px',
    borderRadius: '20px',
    margin: '0 auto',
    maxHeight: '85vh',
    overflowY: 'auto',
  },
}));

const FeatureBox = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'flex-start',
  marginBottom: '24px',
  opacity: 0,
  transform: 'translateY(20px)',
  animation: 'fadeInUp 0.6s forwards',
  '&:nth-of-type(1)': { animationDelay: '0.2s' },
  '&:nth-of-type(2)': { animationDelay: '0.4s' },
  '&:nth-of-type(3)': { animationDelay: '0.6s' },
  '@keyframes fadeInUp': {
    to: {
      opacity: 1,
      transform: 'translateY(0)',
    },
  },
}));

const IconWrapper = styled(Box)(() => ({
  width: '48px',
  height: '48px',
  borderRadius: '12px',
  background: 'linear-gradient(135deg, rgba(123, 97, 255, 0.2) 0%, rgba(159, 133, 255, 0.2) 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '20px',
  flexShrink: 0,
}));

const PlanPage = () => {
  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    user_phone: "",
    user_age: "",
    address: "",
    social_media: "",
    job_status: "",
    occupation: "",
    annual_income: "",
    marital_status: "",
    children: "",
    risk_management: "",
    q1: "", q2: "", q3: "", q4: "", q5: "",
    q6: "", q7: "", q8: "", q9: "", q10: "",
    q11: "", q12: "", q13: "", q14: "", q15: "",
    q16: "", q17: "", q18: "", q19: "", q20: "",
    termsAccepted: false,
  });

  // New state for field errors
  const [fieldErrors, setFieldErrors] = useState({});

  const [currentPage, setCurrentPage] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [animateDirection, setAnimateDirection] = useState("forward");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("US");
  const [manualCountrySelection, setManualCountrySelection] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introAnimating, setIntroAnimating] = useState(false);

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    
    // Check for multiple @ symbols
    if ((email.match(/@/g) || []).length !== 1) {
      return "Email must contain exactly one @ symbol";
    }
    
    const [localPart, domain] = email.split('@');
    
    // Validate local part (before @)
    if (localPart.length === 0) return "Email must have a username before @";
    if (localPart.length > 64) return "Username part is too long (max 64 characters)";
    if (localPart.startsWith('.') || localPart.endsWith('.')) {
      return "Email username cannot start or end with a period";
    }
    if (localPart.includes('..')) {
      return "Email username cannot contain consecutive periods";
    }
    
    // Validate domain part (after @)
    if (domain.length === 0) return "Email must have a domain after @";
    if (domain.length > 253) return "Domain part is too long";
    if (!domain.includes('.')) return "Domain must contain at least one period";
    if (domain.startsWith('.') || domain.endsWith('.')) {
      return "Domain cannot start or end with a period";
    }
    if (domain.startsWith('-') || domain.endsWith('-')) {
      return "Domain cannot start or end with a hyphen";
    }
    if (domain.includes('..')) {
      return "Domain cannot contain consecutive periods";
    }
    
    // Check for valid characters in local part
    const localPartRegex = /^[a-zA-Z0-9._+-]+$/;
    if (!localPartRegex.test(localPart)) {
      return "Email username contains invalid characters";
    }
    
    // Check for valid characters in domain
    const domainRegex = /^[a-zA-Z0-9.-]+$/;
    if (!domainRegex.test(domain)) {
      return "Domain contains invalid characters";
    }
    
    // Validate TLD (last part after final dot)
    const tldParts = domain.split('.');
    const tld = tldParts[tldParts.length - 1];
    if (tld.length < 2) return "Top-level domain must be at least 2 characters";
    if (!/^[a-zA-Z]+$/.test(tld)) return "Top-level domain can only contain letters";
    
    // Check for spaces
    if (email.includes(' ')) return "Email address cannot contain spaces";
    
    // Additional validation to catch common typos
    if (domain) {
      // Gmail variations and typos
      const gmailTypos = [
        'gail.com', 'gmial.com', 'gamail.com', 'gmai.com', 'gmail.co', 'gmail.cm',
        'gmal.com', 'gmailcom', 'gmail.con', 'gmeil.com', 'gmiail.com', 'gmail.om',
        'gmail.cmo', 'gmail.ccom', 'gamil.com', 'gmaill.com'
      ];
      
      // Yahoo variations and typos
      const yahooTypos = [
        'yahooo.com', 'yaho.com', 'yahoo.co', 'yahoo.cm', 'yaboo.com',
        'yahoocom', 'yahoo.con', 'yhaoo.com', 'yahoo.om', 'yahoo.cmo'
      ];
      
      // Hotmail variations and typos
      const hotmailTypos = [
        'hotmial.com', 'hotmailcom', 'hotmail.co', 'hotmail.cm', 'hotmil.com',
        'hotmal.com', 'hotmail.con', 'hotmails.com', 'hotmail.om', 'homail.com'
      ];
      
      // Outlook variations and typos
      const outlookTypos = [
        'outlok.com', 'outook.com', 'outlook.co', 'outlook.cm', 'outlookcom',
        'outlook.con', 'outllook.com', 'outlook.om', 'outlok.co'
      ];
      
      // iCloud variations and typos
      const icloudTypos = [
        'iclod.com', 'icloud.co', 'icloud.cm', 'icloudcom', 'icoud.com',
        'icloud.con', 'icloud.om', 'iclould.com'
      ];
      
      const domainLower = domain.toLowerCase();
      
      if (gmailTypos.includes(domainLower)) {
        return "Did you mean gmail.com? Please check your email address";
      }
      if (yahooTypos.includes(domainLower)) {
        return "Did you mean yahoo.com? Please check your email address";
      }
      if (hotmailTypos.includes(domainLower)) {
        return "Did you mean hotmail.com? Please check your email address";
      }
      if (outlookTypos.includes(domainLower)) {
        return "Did you mean outlook.com? Please check your email address";
      }
      if (icloudTypos.includes(domainLower)) {
        return "Did you mean icloud.com? Please check your email address";
      }
      
      // Check for common domain extensions typos
      if (domain.endsWith('.co')) {
        return "Did you mean .com? Please check your email address";
      }
      if (domain.endsWith('.cm')) {
        return "Did you mean .com? Please check your email address";
      }
      if (domain.endsWith('.con')) {
        return "Did you mean .com? Please check your email address";
      }
      if (domain.endsWith('.om')) {
        return "Did you mean .com? Please check your email address";
      }
      if (domain.endsWith('.cmo')) {
        return "Did you mean .com? Please check your email address";
      }
      if (domain.endsWith('.ccom')) {
        return "Did you mean .com? Please check your email address";
      }
      
      // Check for missing periods in domain
      if (domainLower === 'gmailcom' || domainLower === 'yahoocom' || 
          domainLower === 'hotmailcom' || domainLower === 'outlookcom') {
        return "Missing period before .com - please check your email address";
      }
      
      // Check for obviously fake or test domains
      const fakeDomains = [
        'test.com', 'example.com', 'fake.com', 'invalid.com', 'dummy.com',
        'sample.com', 'demo.com', 'placeholder.com', 'temp.com', 'temporary.com'
      ];
      if (fakeDomains.includes(domainLower)) {
        return "Please enter a valid email address, not a test/example domain";
      }
      
      // Check for domains that are too short to be real
      if (domain.split('.').some(part => part.length === 1 && part !== 'o')) {
        return "Domain parts are too short - please check your email address";
      }
    }
    
    return null;
  };

  const validatePhone = (phone) => {
    if (!phone.trim()) return "Phone number is required";
    // Removed phone number format validation
    return null;
  };

  const validateAge = (age) => {
    if (!age.trim()) return "Age is required";
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum)) return "Age must be a number";
    if (ageNum < 18) return "You must be at least 18 years old";
    if (ageNum > 120) return "Please enter a valid age";
    return null;
  };

  const validateName = (name) => {
    if (!name.trim()) return "Full name is required";
    if (name.trim().length < 2) return "Name must be at least 2 characters";
    if (!/^[a-zA-Z\s'-]+$/.test(name)) return "Name can only contain letters, spaces, apostrophes, and hyphens";
    return null;
  };

  const validateAddress = (address) => {
    if (!address.trim()) return "Address is required";
    if (address.trim().length < 10) return "Please enter a complete address";
    return null;
  };

  const validateRequired = (value, fieldName) => {
    if (!value || !value.toString().trim()) {
      return `${fieldName} is required`;
    }
    return null;
  };

  // Enhanced validation function
  const validateField = (fieldId, value) => {
    switch (fieldId) {
      case 'user_name':
        return validateName(value);
      case 'user_email':
        return validateEmail(value);
      case 'user_phone':
        return validatePhone(value);
      case 'user_age':
        return validateAge(value);
      case 'address':
        return validateAddress(value);
      case 'social_media':
        return validateRequired(value, 'Social media');
      case 'occupation':
        return validateRequired(value, 'Occupation');
      default:
        if (fieldId.startsWith('q') || ['job_status', 'annual_income', 'marital_status', 'children', 'risk_management'].includes(fieldId)) {
          return validateRequired(value, 'This field');
        }
        return null;
    }
  };

  // Validate current page fields
  const validateCurrentPage = () => {
    const currentQuestions = questions.slice(currentPage * 5, (currentPage + 1) * 5);
    const newErrors = {};
    let hasErrors = false;

    currentQuestions.forEach(({ id }) => {
      const error = validateField(id, formData[id]);
      if (error) {
        newErrors[id] = error;
        hasErrors = true;
      }
    });

    setFieldErrors(prev => ({ ...prev, ...newErrors }));
    return !hasErrors;
  };

  // Clear error when field value changes
  const clearFieldError = (fieldId) => {
    setFieldErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldId];
      return newErrors;
    });
  };

  useEffect(() => {
    if (submitError) setSubmitError(null);
    const timeout = setTimeout(() => {
      // Animation handling
    }, 100);
    return () => clearTimeout(timeout);
  }, [currentPage, submitError]);

  useEffect(() => {
    if (!formData.user_phone) setManualCountrySelection(false);
  }, [formData.user_phone]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Only clear field error when user starts typing (no real-time validation)
    clearFieldError(name);
    
    if (submitError) setSubmitError(null);
    if (submitSuccess) setSubmitSuccess(false);
  };

  const handlePhoneChange = (value, country, e) => {
    const isManual = e?.target?.classList?.contains("selected-flag");
    if (isManual) {
      setManualCountrySelection(true);
      setSelectedCountry(country?.countryCode?.toUpperCase() || "US");
    }
    if (!manualCountrySelection && value) {
      const parsed = parsePhoneNumberFromString(value);
      if (parsed?.country) {
        setSelectedCountry(parsed.country);
      }
    }
    
    setFormData((prev) => ({
      ...prev,
      user_phone: value
    }));

    // Only clear error when user starts typing (no real-time validation)
    clearFieldError('user_phone');
  };

  const handleStartForm = () => {
    setIntroAnimating(true);
    setTimeout(() => {
      setShowIntro(false);
      setIntroAnimating(false);
    }, 500);
  };

  const setErrorWithTimeout = (message) => {
    setSubmitError(null);
    setTimeout(() => {
      setSubmitError(message);
      setTimeout(() => {
        setSubmitError(null);
      }, 3000);
    }, 10);
  };

  const normalizeAnswer = (field, value) => {
    if (!value) return "";
    let normalized = value.trim()
      .replace(/ - /g, "–")
      .replace(/-/g, "–")
      .replace(/'/g, "'");
    
    const exactFixes = {
      q6: { "1-2 hours": "1–2 hours" },
      q13: { "1-2 (e.g., RSI, MACD)": "1–2 (e.g., RSI, MACD)" }
    };
    
    if (exactFixes[field] && exactFixes[field][value]) {
      return exactFixes[field][value];
    }
    
    return normalized;
  };

  const nextPage = () => {
    if (!validateCurrentPage()) {
      // Show specific error message for validation failures
      const currentQuestions = questions.slice(currentPage * 5, (currentPage + 1) * 5);
      const firstErrorField = currentQuestions.find(({ id }) => fieldErrors[id]);
      
      if (firstErrorField) {
        const fieldLabel = firstErrorField.label.replace('?', '');
        setErrorWithTimeout(`${fieldLabel}: ${fieldErrors[firstErrorField.id]}`);
      } else {
        setErrorWithTimeout('Please fix the errors above before proceeding.');
      }
      return;
    }

    setSubmitError(null);
    setIsLoading(true);
    setAnimateDirection("forward");
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  };

  const prevPage = () => {
    setSubmitError(null);
    setIsLoading(true);
    setAnimateDirection("backward");
    setTimeout(() => {
      setCurrentPage(prev => prev - 1);
      setIsLoading(false);
    }, 500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateCurrentPage()) {
      // Show specific error message for validation failures
      const currentQuestions = questions.slice(currentPage * 5, (currentPage + 1) * 5);
      const firstErrorField = currentQuestions.find(({ id }) => fieldErrors[id]);
      
      if (firstErrorField) {
        const fieldLabel = firstErrorField.label.replace('?', '');
        setErrorWithTimeout(`${fieldLabel}: ${fieldErrors[firstErrorField.id]}`);
      } else {
        setErrorWithTimeout('Please fix the errors above before submitting.');
      }
      return;
    }

    // Check if terms are accepted
    if (!formData.termsAccepted) {
      setErrorWithTimeout('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    const allFormFields = {
      user_name: "", user_email: "", user_phone: "", user_age: "",
      risk_management: "", address: "",
      q1: "", q2: "", q3: "", q4: "", q5: "",
      q6: "", q7: "", q8: "", q9: "", q10: "",
      q11: "", q12: "", q13: "", q14: "", q15: "",
      q16: "", q17: "", q18: "", q19: "", q20: "",
      ...formData
    };

    const formFieldFixes = {};
    for (let i = 1; i <= 20; i++) {
      const key = `q${i}`;
      formFieldFixes[key] = normalizeAnswer(key, allFormFields[key]);
    }

    const transformedData = {
      name: allFormFields.user_name,
      email: allFormFields.user_email,
      phone: allFormFields.user_phone,
      age: allFormFields.user_age,
      risk_management: allFormFields.risk_management,
      address: allFormFields.address,
      ...formFieldFixes,
      social_media: allFormFields.social_media,
      job_status: allFormFields.job_status,
      occupation: allFormFields.occupation,
      annual_income: allFormFields.annual_income,
      marital_status: allFormFields.marital_status,
      children: allFormFields.children,
      preferred_instrument: formFieldFixes.q8,
      trading_level: formFieldFixes.q1,
      trading_style: formFieldFixes.q3,
      trading_goals: formFieldFixes.q4,
      availability: formFieldFixes.q5,
      terms_accepted: formData.termsAccepted
    };

    console.log("Final cleaned data being submitted:", transformedData);

    try {
      const result = await apiRequest(API_ENDPOINTS.SUBMIT_FORM, {
        method: "POST",
        body: JSON.stringify(transformedData)
      });

      setSubmitSuccess(true);
      setFormData({
        user_name: "", user_email: "", user_phone: "", user_age: "",
        risk_management: "", address: "",
        q1: "", q2: "", q3: "", q4: "", q5: "",
        q6: "", q7: "", q8: "", q9: "", q10: "",
        q11: "", q12: "", q13: "", q14: "", q15: "",
        q16: "", q17: "", q18: "", q19: "", q20: "",
        termsAccepted: false
      });
      setFieldErrors({});

      setTimeout(() => {
        window.location.href = '/';
      }, 4000);
    } catch (err) {
      console.error("Submission Error:", err);
      
      let errorMessage = "Failed to submit form. Please try again.";
      
      // Check if the error has a response with error details
      if (err.response) {
        // Server responded with an error status
        if (err.response.status === 400) {
          // Bad request - usually validation errors
          const errorData = err.response.data || {};
          if (errorData.error) {
            errorMessage = errorData.error;
          } else {
            errorMessage = "Invalid data submitted. Please check your entries and try again.";
          }
        } else if (err.response.status >= 500) {
          errorMessage = "Server error. Please try again in a few moments.";
        } else {
          errorMessage = "An error occurred while processing your request.";
        }
      } else if (err.message) {
        // Handle different types of errors based on message content
        if (err.message.includes('Invalid email address')) {
          errorMessage = "Invalid email address. Please check your email and try again.";
        } else if (err.message.includes('Network Error') || err.message.includes('Failed to fetch')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (err.message.includes('HTTP 400') || err.message.includes('Bad Request')) {
          errorMessage = "Invalid data submitted. Please check your entries and try again.";
        } else if (err.message.includes('HTTP 5')) {
          errorMessage = "Server error. Please try again in a few moments.";
        }
      }
      
      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const questions = [
    { id: "user_name", label: "What is your full name?", type: "text" },
    { id: "user_email", label: "What is your email address?", type: "email" },
    { id: "user_phone", label: "What is your phone number?", type: "tel" },
    { id: "user_age", label: "What is your age?", type: "number" },
    { id: "address", label: "What is your address?", type: "text" },
    { id: "social_media", label: "Please list your social media (e.g., Instagram, Facebook)", type: "text" },
    { id: "job_status", label: "Do you currently have a job?", options: ["Yes, full-time", "Yes, part-time", "No"] },
    { id: "occupation", label: "What is your current occupation?", type: "text" },
    { id: "annual_income", label: "How much money do you make a year?", options: ["Less than $25,000", "$25,000 - $49,999", "$50,000 - $99,999", "$100,000+"] },
    { id: "marital_status", label: "Are you married?", options: ["Yes", "No", "Prefer not to say"] },
    { id: "children", label: "Do you have children?", options: ["Yes", "No"] },
    {
      id: "risk_management",
      label: "Which risk management method do you use?",
      options: ["Stop-Loss Orders", "Trailing Stop-Loss", "Hedging"]
    },
    { id: "q1", label: "What is your current level of trading experience?", options: ["Beginner", "Intermediate", "Advanced"] },
    { id: "q2", label: "Have you ever placed a real-money trade?", options: ["Yes", "No"] },
    { id: "q3", label: "What type of trader do you want to become?", options: ["Day Trader", "Swing Trader", "Scalper"] },
    { id: "q4", label: "What's your primary goal with trading?", options: ["Build wealth over time", "Make monthly income", "Quick profits", "Quit your job eventually"] },
    { id: "q5", label: "What time(s) of day are you available to trade?", options: ["Morning (6AM–12PM EST)", "Afternoon (12PM–6PM EST)", "Evening (6PM–12AM EST)", "Overnight (12AM–6AM EST)"] },
    { id: "q6", label: "How many hours per day can you dedicate to trading or learning?", options: ["Less than 1 hour", "1–2 hours", "3+ hours"] },
    { id: "q7", label: "What is your preferred trading session?", options: ["London (3AM–6AM EST)", "New York (9AM–12PM EST)", "Asian (7PM–11PM EST)"] },
    { id: "q8", label: "What are you most interested in trading?", options: ["Options", "Forex"] },
    { id: "q9", label: "What's your preferred trading method?", options: ["Technical Analysis", "Fundamental Analysis", "Both"] },
    { id: "q10", label: "How do you react after a loss?", options: ["I get emotional", "I analyze it calmly"] },
    { id: "q11", label: "Which best describes your risk tolerance?", options: ["Conservative", "Moderate", "Aggressive"] },
    { id: "q12", label: "How comfortable are you using trading platforms/tools?", options: ["Not at all", "Somewhat", "Very confident"] },
    { id: "q13", label: "Do you use any indicators?", options: ["No", "1–2 (e.g., RSI, MACD)", "Multiple"] },
    { id: "q14", label: "Do you journal or track your trades?", options: ["Yes", "No"] },
    { id: "q15", label: "What frustrates you most about trading?", options: ["Inconsistency", "Emotions", "Too much information"] },
    { id: "q16", label: "Do you follow news or social media for trading decisions?", options: ["Yes", "No"] },
    { id: "q17", label: "What is your biggest fear in trading?", options: ["Losing money", "Missing out", "Being wrong", "Not progressing"] },
    { id: "q18", label: "Would you prefer a step-by-step plan or a flexible structure?", options: ["Step-by-step", "Flexible"] },
    { id: "q19", label: "Do you have someone to guide or hold you accountable?", options: ["Yes", "No"] },
    { id: "q20", label: "What challenges do you face in sticking to a trading plan?", options: ["Strategy overload", "Can't stick to plan", "Overthink entries"] }
  ];

  // Calculate total pages and progress more accurately
  const totalPages = Math.ceil(questions.length / 5);
  // Show 0% for first page, and scale remaining progress across other pages
  const progress = currentPage === 0 ? 0 : ((currentPage) / (totalPages - 1)) * 100;

  return (
    <Box
      className={styles.planPage}
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '120px 20px 40px',
        background: 'linear-gradient(135deg, #191921 0%, #1A1A2E 50%, #212140 100%)',
        overflow: 'hidden',
      }}
    >
      <Header />

      {showIntro && (
        <>
          <Backdrop
            open={showIntro}
            sx={{
              zIndex: 1299,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(10px)',
              opacity: introAnimating ? 0 : 1,
              transition: 'opacity 0.5s ease',
            }}
          />
          <IntroOverlay
            sx={{
              opacity: introAnimating ? 0 : 1,
              transform: introAnimating ? 'scale(0.95)' : 'scale(1)',
              transition: 'all 0.5s ease',
            }}
          >
            <IntroCard>
              {/* Decorative gradient orb - responsive */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '-100px',
                  right: '-100px',
                  width: '300px',
                  height: '300px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(123, 97, 255, 0.3) 0%, transparent 70%)',
                  filter: 'blur(60px)',
                  zIndex: 0,
                  '@media (max-width: 768px)': {
                    width: '200px',
                    height: '200px',
                    top: '-60px',
                    right: '-60px',
                    filter: 'blur(40px)',
                  },
                }}
              />

              <Box sx={{ position: 'relative', zIndex: 1 }}>
                {/* Welcome text - responsive typography */}
                <Fade in={true} timeout={600}>
                  <Typography
                    variant="h3"
                    sx={{
                      color: 'white',
                      fontWeight: 700,
                      marginBottom: '16px',
                      textAlign: 'center',
                      fontSize: 'clamp(1.75rem, 4vw, 3rem)',
                      lineHeight: 1.2,
                    }}
                  >
                    Create Your Personalized TradeIT Plan
                  </Typography>
                </Fade>

                <Fade in={true} timeout={800} style={{ transitionDelay: '200ms' }}>
                  <Typography
                    variant="h6"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.7)',
                      marginBottom: '48px',
                      textAlign: 'center',
                      fontWeight: 400,
                      lineHeight: 1.6,
                      fontSize: 'clamp(0.9rem, 2.5vw, 1.25rem)',
                    }}
                  >
                    Our expert system will analyze your responses to craft a custom trading strategy
                    designed specifically for your goals, experience, and lifestyle.
                  </Typography>
                </Fade>

                {/* Feature boxes */}
                <Box sx={{ marginBottom: '48px' }}>
                  <FeatureBox>
                    <IconWrapper>
                      <Target size={24} color="#7B61FF" />
                    </IconWrapper>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          marginBottom: '4px',
                          fontSize: 'clamp(0.95rem, 2vw, 1.1rem)',
                        }}
                      >
                        Tailored to Your Goals
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255, 255, 255, 0.6)',
                          lineHeight: 1.6,
                          fontSize: 'clamp(0.8rem, 1.8vw, 0.875rem)',
                        }}
                      >
                        Whether you're looking to build long-term wealth or generate monthly income,
                        we'll create a strategy that aligns with your objectives.
                      </Typography>
                    </Box>
                  </FeatureBox>

                  <FeatureBox>
                    <IconWrapper>
                      <Brain size={24} color="#7B61FF" />
                    </IconWrapper>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          marginBottom: '4px',
                          fontSize: 'clamp(0.95rem, 2vw, 1.1rem)',
                        }}
                      >
                        Psychology-Based Approach
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255, 255, 255, 0.6)',
                          lineHeight: 1.6,
                          fontSize: 'clamp(0.8rem, 1.8vw, 0.875rem)',
                        }}
                      >
                        We'll assess your trading psychology and risk tolerance to ensure your plan
                        works with your mindset, not against it.
                      </Typography>
                    </Box>
                  </FeatureBox>

                  <FeatureBox>
                    <IconWrapper>
                      <TrendingUp size={24} color="#7B61FF" />
                    </IconWrapper>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          marginBottom: '4px',
                          fontSize: 'clamp(0.95rem, 2vw, 1.1rem)',
                        }}
                      >
                        Professional Analysis
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255, 255, 255, 0.6)',
                          lineHeight: 1.6,
                          fontSize: 'clamp(0.8rem, 1.8vw, 0.875rem)',
                        }}
                      >
                        Your responses will be carefully reviewed and refined using insights from experienced traders, delivering a comprehensive plan within 48 hours.
                      </Typography>
                    </Box>
                  </FeatureBox>
                </Box>

                {/* Start button */}
                <Fade in={true} timeout={1000} style={{ transitionDelay: '800ms' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                    <Button
                      onClick={handleStartForm}
                      variant="contained"
                      endIcon={<ChevronRight />}
                      sx={{
                        background: 'linear-gradient(90deg, #7B61FF 0%, #9F85FF 100%)',
                        color: 'white',
                        padding: 'clamp(10px, 2vw, 14px) clamp(20px, 4vw, 32px)',
                        fontSize: 'clamp(0.9rem, 2.2vw, 1.1rem)',
                        fontWeight: 600,
                        borderRadius: '14px',
                        textTransform: 'none',
                        boxShadow: '0 8px 25px rgba(123, 97, 255, 0.3)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          background: 'linear-gradient(90deg, #6B51EF 0%, #8F75FF 100%)',
                          boxShadow: '0 12px 35px rgba(123, 97, 255, 0.4)',
                          transform: 'translateY(-2px)',
                        },
                      }}
                    >
                      Start Your Assessment
                    </Button>
                  </Box>
                </Fade>

                {/* Time estimate */}
                <Fade in={true} timeout={1200} style={{ transitionDelay: '1000ms' }}>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.5)',
                      textAlign: 'center',
                      marginTop: 'clamp(16px, 3vw, 24px)',
                      fontSize: 'clamp(0.75rem, 1.5vw, 0.9rem)',
                    }}
                  >
                    ⏱️ Takes approximately 5-7 minutes to complete
                  </Typography>
                </Fade>
              </Box>
            </IntroCard>
          </IntroOverlay>
        </>
      )}

      {!showIntro && (
        <>
          {/* Background Elements */}
          <GlowingBackground sx={{ top: '20%', left: '10%' }} />
          <GlowingBackground sx={{ top: '60%', right: '10%', animation: 'pulse 6s infinite alternate-reverse' }} />

          {/* Progress Indicator */}
          <Box sx={{
            width: '100%',
            maxWidth: '700px',
            margin: '0 auto 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'relative',
            zIndex: 2
          }}>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              Step {currentPage + 1} of {totalPages}
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              {currentPage === 0 ? "0" : Math.round(progress)}% Complete
            </Typography>
          </Box>

          <Box
            sx={{
              width: '100%',
              maxWidth: '700px',
              height: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '10px',
              overflow: 'hidden',
              marginBottom: '40px',
              position: 'relative',
              zIndex: 2
            }}
          >
            <Box sx={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #7B61FF 0%, #9F85FF 100%)',
              borderRadius: '10px',
              transition: 'width 0.5s ease'
            }} />
          </Box>

          {/* Main Form */}
          <Zoom in={true} timeout={800}>
            <FormCard
              component="form"
              onSubmit={handleSubmit}
              sx={{
                transform: isLoading ? 'scale(0.98)' : 'scale(1)',
                opacity: isLoading ? 0.8 : 1,
              }}
            >
              {/* Page Title */}
              <Box sx={{ marginBottom: '30px', textAlign: 'center' }}>
                <Typography
                  variant="h5"
                  sx={{
                    color: 'white',
                    fontWeight: 600,
                    marginBottom: '8px'
                  }}
                >
                  {currentPage === 0 ? "Personal Information" :
                   currentPage === 1 ? "Professional Background" :
                   currentPage === 2 ? "Trading Experience" :
                   currentPage === 3 ? "Trading Preferences" :
                   currentPage === 4 ? "Trading Psychology" :
                   currentPage === 5 ? "Trading Mindset" :
                   "Final Steps"}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.6)',
                  }}
                >
                  {currentPage === 0 ? "Let's start with the basics about you" :
                   currentPage === 1 ? "Tell us about your professional life" :
                   currentPage === 2 ? "Let's understand your trading background" :
                   currentPage === 3 ? "How do you prefer to trade?" :
                   currentPage === 4 ? "Understanding your trading mindset" :
                   currentPage === 5 ? "Your approach to trading decisions" :
                   "Almost done! Last couple of questions"}
                </Typography>
              </Box>

              {/* Questions */}
              <Fade
                in={true}
                timeout={300}
                style={{
                  transformOrigin: "center center"
                }}
              >
                <Box sx={{ width: '100%' }}>
                  <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px', // Further increased gap between form fields
                    width: '100%',
                    transform: isLoading ?
                      (animateDirection === "forward" ? 'translateX(-30px)' : 'translateX(30px)') :
                      'translateX(0)',
                    opacity: isLoading ? 0.5 : 1,
                    transition: 'transform 0.3s ease, opacity 0.3s ease'
                  }}>
                    {questions
                      .slice(currentPage * 5, (currentPage + 1) * 5)
                      .map(({ id, label, type, options }, index) => (
                        <Fade
                          key={id}
                          in={true}
                          timeout={500}
                          style={{ transitionDelay: `${index * 100}ms` }}
                        >
                          <Box>
                            {id === "user_phone" ? (
                              <>
                                <StyledPhoneInputWrapper error={!!fieldErrors[id]}>
                                  <div className="phone-wrapper">
                                    <PhoneInput
                                      id="user_phone"
                                      country={selectedCountry ? selectedCountry.toLowerCase() : "us"}
                                      value={formData.user_phone}
                                      onChange={handlePhoneChange}
                                      onCountryChange={(country) => {
                                        setSelectedCountry(country?.toUpperCase?.() || "US");
                                        setManualCountrySelection(true);
                                      }}
                                      enableSearch
                                      preferredCountries={["us", "gb", "ca", "au"]}
                                      onlyCountries={[
                                        "af", "al", "dz", "as", "ad", "ao", "ai", "ag", "ar", "am", "aw", "au",
                                        "at", "az", "bs", "bh", "bd", "bb", "by", "be", "bz", "bj", "bm", "bt",
                                        "bo", "ba", "bw", "br", "io", "vg", "bn", "bg", "bf", "bi", "kh", "cm",
                                        "ca", "cv", "bq", "ky", "cf", "td", "cl", "cn", "cx", "cc", "co", "km",
                                        "cd", "cg", "ck", "cr", "ci", "hr", "cu", "cw", "cy", "cz", "dk", "dj",
                                        "dm", "do", "ec", "eg", "sv", "gq", "er", "ee", "et", "fk", "fo", "fj",
                                        "fi", "fr", "gf", "pf", "ga", "gm", "ge", "de", "gh", "gi", "gr", "gl",
                                        "gd", "gp", "gu", "gt", "gn", "gw", "gy", "ht", "hn", "hk", "hu", "is",
                                        "in", "id", "ir", "iq", "ie", "il", "it", "jm", "jp", "jo", "kz", "ke",
                                        "ki", "kw", "kg", "la", "lv", "lb", "ls", "lr", "ly", "li", "lt", "lu",
                                        "mo", "mk", "mg", "mw", "my", "mv", "ml", "mt", "mh", "mq", "mr", "mu",
                                        "yt", "mx", "fm", "md", "mc", "mn", "me", "ms", "ma", "mz", "mm", "na",
                                        "nr", "np", "nl", "nc", "nz", "ni", "ne", "ng", "nu", "nf", "kp", "mp",
                                        "no", "om", "pk", "pw", "ps", "pa", "pg", "py", "pe", "ph", "pl", "pt",
                                        "pr", "qa", "re", "ro", "ru", "rw", "bl", "sh", "kn", "lc", "mf", "pm",
                                        "vc", "ws", "sm", "st", "sa", "sn", "rs", "sc", "sl", "sg", "sx", "sk",
                                        "si", "sb", "so", "za", "kr", "ss", "es", "lk", "sd", "sr", "sj", "sz",
                                        "se", "ch", "sy", "tw", "tj", "tz", "th", "tl", "tg", "tk", "to", "tt",
                                        "tn", "tr", "tm", "tc", "tv", "vi", "ug", "ua", "ae", "gb", "us", "uy",
                                        "uz", "vu", "va", "ve", "vn", "wf", "eh", "ye", "zm", "zw"
                                      ]}
                                      disableSearchIcon
                                      searchPlaceholder="Search countries"
                                      placeholder="What is your phone number?"
                                      inputProps={{
                                        name: "phone",
                                        required: true,
                                        disabled: isSubmitting,
                                      }}
                                    />
                                  </div>
                                </StyledPhoneInputWrapper>
                                {fieldErrors[id] && (
                                  <ErrorMessage>{fieldErrors[id]}</ErrorMessage>
                                )}
                              </>
                            ) : options ? (
                              <>
                                <StyledFormControl error={!!fieldErrors[id]}>
                                  <InputLabel id={`${id}-label`}>{label}</InputLabel>
                                  <Select
                                    labelId={`${id}-label`}
                                    id={id}
                                    name={id}
                                    value={formData[id]}
                                    onChange={handleChange}
                                    label={label}
                                    required
                                    MenuProps={{
                                      PaperProps: {
                                        style: {
                                          backgroundColor: '#292840',
                                          borderRadius: '10px',
                                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
                                          border: '1px solid rgba(255, 255, 255, 0.1)',
                                        }
                                      }
                                    }}
                                  >
                                    <MenuItem value="" disabled>Select an option</MenuItem>
                                    {options.map((option) => (
                                      <MenuItem
                                        key={option}
                                        value={option}
                                        sx={{
                                          color: 'white',
                                          '&:hover': {
                                            backgroundColor: 'rgba(123, 97, 255, 0.2)',
                                          },
                                          '&.Mui-selected': {
                                            backgroundColor: 'rgba(123, 97, 255, 0.3)',
                                            '&:hover': {
                                              backgroundColor: 'rgba(123, 97, 255, 0.4)',
                                            }
                                          }
                                        }}
                                      >
                                        {option}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </StyledFormControl>
                                {fieldErrors[id] && (
                                  <ErrorMessage>{fieldErrors[id]}</ErrorMessage>
                                )}
                              </>
                            ) : (
                              <>
                                <StyledTextField
                                  id={id}
                                  name={id}
                                  label={label}
                                  type={type || "text"}
                                  value={formData[id]}
                                  onChange={handleChange}
                                  variant="outlined"
                                  required
                                  fullWidth
                                  error={!!fieldErrors[id]}
                                />
                                {fieldErrors[id] && (
                                  <ErrorMessage>{fieldErrors[id]}</ErrorMessage>
                                )}
                              </>
                            )}
                          </Box>
                        </Fade>
                      ))}
                  </Box>
                </Box>
              </Fade>

              {/* Terms and Conditions Checkbox - Only show on last page */}
              {currentPage === Math.ceil(questions.length / 5) - 1 && (
                <Fade in={true} timeout={500} style={{ transitionDelay: '400ms' }}>
                  <StyledCheckboxContainer>
                    <TermsText>
                      <StyledCheckbox
                        type="checkbox"
                        id="termsAccepted"
                        checked={formData.termsAccepted}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, termsAccepted: e.target.checked }));
                          if (submitError) setSubmitError(null);
                        }}
                      />
                      <label htmlFor="termsAccepted" style={{ cursor: 'pointer', flex: 1 }}>
                        I have read and agree to the{' '}
                        <a
                          href="/terms-conditions"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Terms of Service
                        </a>
                        {' '}and{' '}
                        <a
                          href="/terms-conditions#privacy"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Privacy Policy
                        </a>
                        . I understand that my information will be used to create a personalized trading plan and for the purposes outlined in these documents. *
                      </label>
                    </TermsText>
                  </StyledCheckboxContainer>
                </Fade>
              )}

              {/* Navigation Buttons */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '40px',
                  position: 'relative',
                  zIndex: 10,
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                {currentPage > 0 ? (
                  <Button
                    variant="outlined"
                    onClick={prevPage}
                    disabled={isLoading || isSubmitting}
                    sx={{
                      borderColor: 'rgba(123, 97, 255, 0.5)',
                      color: 'white',
                      '&:hover': {
                        borderColor: '#7B61FF',
                        backgroundColor: 'rgba(123, 97, 255, 0.1)',
                      },
                      padding: '10px 24px',
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 500,
                      fontSize: '16px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                      transition: 'all 0.3s ease',
                      flex: currentPage === Math.ceil(questions.length / 5) - 1 ? '0 0 auto' : '1',
                    }}
                  >
                    Previous
                  </Button>
                ) : (
                  <Box />
                )}

                {currentPage < Math.ceil(questions.length / 5) - 1 ? (
                  <Button
                    variant="contained"
                    onClick={nextPage}
                    disabled={isLoading}
                    sx={{
                      background: 'linear-gradient(90deg, #7B61FF 0%, #9F85FF 100%)',
                      color: 'white',
                      '&:hover': {
                        background: 'linear-gradient(90deg, #6B51EF 0%, #8F75FF 100%)',
                        boxShadow: '0 4px 20px rgba(123, 97, 255, 0.4)',
                      },
                      padding: '10px 24px',
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 500,
                      fontSize: '16px',
                      boxShadow: '0 4px 15px rgba(123, 97, 255, 0.3)',
                      transition: 'all 0.3s ease',
                      flex: '1',
                    }}
                  >
                    {isLoading ? <CircularProgress size={20} color="inherit" /> : "Next"}
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || !formData.termsAccepted}
                    sx={{
                      background: formData.termsAccepted
                        ? 'linear-gradient(90deg, #7B61FF 0%, #9F85FF 100%)'
                        : 'linear-gradient(90deg, #666 0%, #777 100%)',
                      color: 'white',
                      '&:hover': {
                        background: formData.termsAccepted
                          ? 'linear-gradient(90deg, #6B51EF 0%, #8F75FF 100%)'
                          : 'linear-gradient(90deg, #666 0%, #777 100%)',
                        boxShadow: formData.termsAccepted
                          ? '0 4px 20px rgba(123, 97, 255, 0.4)'
                          : 'none',
                      },
                      padding: '10px 28px',
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 500,
                      fontSize: '16px',
                      boxShadow: formData.termsAccepted
                        ? '0 4px 15px rgba(123, 97, 255, 0.3)'
                        : 'none',
                      transition: 'all 0.3s ease',
                      opacity: formData.termsAccepted ? 1 : 0.6,
                      flex: '1 1 auto',
                    }}
                  >
                    {isSubmitting ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      "Submit Your Information"
                    )}
                  </Button>
                )}
              </Box>

              {/* Error Message */}
              <Fade in={!!submitError} timeout={600}>
                <Box
                  sx={{
                    display: submitError ? 'block' : 'none',
                    color: '#FF5555',
                    marginTop: '20px',
                    padding: '15px',
                    backgroundColor: 'rgba(255, 85, 85, 0.1)',
                    border: '1px solid rgba(255, 85, 85, 0.3)',
                    borderRadius: '12px',
                    width: '100%',
                    fontSize: '14px',
                    textAlign: 'center',
                    animation: submitError ? 'slideInDown 0.5s forwards, slideOutDown 0.5s forwards 2.5s' : 'none'
                  }}
                >
                  {submitError}
                </Box>
              </Fade>

              <style>{`
                @keyframes slideInDown {
                  from {
                    transform: translateY(-20px);
                    opacity: 0;
                  }
                  to {
                    transform: translateY(0);
                    opacity: 1;
                  }
                }
                @keyframes slideOutDown {
                  from {
                    transform: translateY(0);
                    opacity: 1;
                  }
                  to {
                    transform: translateY(20px);
                    opacity: 0;
                  }
                }
              `}</style>
            </FormCard>
          </Zoom>

          {/* Success Modal */}
          <Modal
            open={submitSuccess}
            onClose={() => setSubmitSuccess(false)}
            closeAfterTransition
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Fade in={submitSuccess}>
              <Box sx={{
                backgroundColor: 'rgba(30, 30, 46, 0.9)',
                borderRadius: '24px',
                border: '1px solid rgba(123, 97, 255, 0.3)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(123, 97, 255, 0.2)',
                padding: '40px',
                maxWidth: '600px',
                width: '90%',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}>
                {/* Background glow effect */}
                <Box sx={{
                  position: 'absolute',
                  top: '-50%',
                  left: '-50%',
                  width: '200%',
                  height: '200%',
                  background: 'radial-gradient(circle, rgba(123, 97, 255, 0.2) 0%, rgba(30, 30, 46, 0) 50%)',
                  zIndex: 0,
                }} />

                {/* Success icon animation */}
                <Zoom in={true} timeout={500}>
                  <Box
                    sx={{
                      width: '80px',
                      height: '80px',
                      margin: '0 auto 20px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #7B61FF 0%, #9F85FF 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 8px 30px rgba(123, 97, 255, 0.4)',
                      zIndex: 1,
                      position: 'relative',
                    }}
                  >
                    <Fade in={true} timeout={800} style={{ transitionDelay: '300ms' }}>
                      <Box sx={{ position: 'relative', zIndex: 2 }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M5 13l4 4L19 7"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{
                              strokeDasharray: 30,
                              strokeDashoffset: 0,
                              animation: 'drawCheck 1s ease forwards'
                            }}
                          />
                        </svg>
                      </Box>
                    </Fade>
                  </Box>
                </Zoom>

                <style>{`
                  @keyframes drawCheck {
                    0% {
                      stroke-dashoffset: 30;
                    }
                    100% {
                      stroke-dashoffset: 0;
                    }
                  }
                `}</style>

                <Fade in={true} timeout={500} style={{ transitionDelay: '200ms' }}>
                  <Typography
                    variant="h4"
                    sx={{
                      color: 'white',
                      marginBottom: '16px',
                      fontWeight: 700,
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    Thank You!
                  </Typography>
                </Fade>

                <Fade in={true} timeout={500} style={{ transitionDelay: '300ms' }}>
                  <Typography
                    variant="h6"
                    sx={{
                      color: 'white',
                      marginBottom: '24px',
                      fontWeight: 400,
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    Your personalized TradeIT plan is on its way
                  </Typography>
                </Fade>

                <Fade in={true} timeout={500} style={{ transitionDelay: '400ms' }}>
                  <Typography
                    variant="body1"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.7)',
                      marginBottom: '20px',
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    Our team is analyzing your responses to create a customized trading strategy tailored specifically for you. You'll receive your plan within 48 hours.
                  </Typography>
                </Fade>
              </Box>
            </Fade>
          </Modal>

          {/* Background Elements */}
          <Box
            className={styles.planPageChild}
            sx={{
              width: '500px',
              height: '500px',
              position: 'absolute',
              bottom: '-250px',
              right: '-150px',
              filter: 'blur(120px)',
              background: 'radial-gradient(circle, rgba(123, 97, 255, 0.2) 0%, rgba(30, 30, 46, 0) 70%)',
              zIndex: 0,
              animation: 'rotate 30s linear infinite',
              '@keyframes rotate': {
                '0%': {
                  transform: 'rotate(0deg)',
                },
                '100%': {
                  transform: 'rotate(360deg)',
                },
              },
            }}
          />

          {/* Floating Elements Animation - Using CSS animations */}
          <Box
            sx={{
              position: 'absolute',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#7B61FF',
              filter: 'blur(3px)',
              top: '30%',
              left: '10%',
              zIndex: 0,
              animation: 'floatParticle1 10s ease-in-out infinite'
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              background: '#9F85FF',
              filter: 'blur(5px)',
              top: '60%',
              right: '15%',
              zIndex: 0,
              animation: 'floatParticle2 15s ease-in-out 2s infinite'
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#585def',
              filter: 'blur(4px)',
              bottom: '20%',
              left: '15%',
              zIndex: 0,
              animation: 'floatParticle3 12s ease-in-out 1s infinite'
            }}
          />

          <style>{`
            @keyframes floatParticle1 {
              0%, 100% { transform: translateY(0); opacity: 0.5; }
              50% { transform: translateY(-20px); opacity: 0.8; }
            }
            @keyframes floatParticle2 {
              0%, 100% { transform: translateY(0); opacity: 0.3; }
              50% { transform: translateY(-30px); opacity: 0.7; }
            }
            @keyframes floatParticle3 {
              0%, 100% { transform: translateY(0); opacity: 0.4; }
              50% { transform: translateY(-25px); opacity: 0.6; }
            }
          `}</style>
        </>
      )}
    </Box>
  );
};

export default PlanPage;