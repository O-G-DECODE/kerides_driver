import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../app/_layout"; // Imported from your global app layout context
import authService from "../services/authServices";
import api from "../services/api";

interface DriverFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  agreement: boolean;
}

export const useDriverRegistration = () => {
  const router = useRouter();
  const { login } = useAuth(); // Global trigger to transition to layout tabs

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState<DriverFormData>({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    agreement: false,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Email OTP verification states
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [canResendOtp, setCanResendOtp] = useState(true);

  // Timer countdown effect for OTP resends
  useEffect(() => {
    if (otpTimer > 0) {
      const interval = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            setCanResendOtp(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [otpTimer]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Name is required";
      isValid = false;
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Name must be at least 2 characters";
      isValid = false;
    }

    if (!formData.email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }

    if (!formData.phoneNumber) {
      newErrors.phoneNumber = "Phone number is required";
      isValid = false;
    } else if (!/^[0-9]{10}$/.test(formData.phoneNumber.replace(/[\s-]/g, ""))) {
      newErrors.phoneNumber = "Please enter a valid 10-digit phone number";
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
      isValid = false;
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = "Password must contain uppercase, lowercase, and number";
      isValid = false;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    if (!formData.agreement) {
      newErrors.agreement = "You must agree to the terms to continue";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Send OTP to email
  const handleSendOtp = async () => {
    if (!formData.email) {
      setErrors((prev) => ({ ...prev, email: "Email is required" }));
      return;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email" }));
      return;
    }

    setOtpLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/send-otp', { email: formData.email });
      setOtpSent(true);
      setOtpTimer(180); // 3 minutes countdown
      setCanResendOtp(false);
      setError(null);
      console.log('✅ OTP sent:', response.data);
    } catch (err: any) {
      console.error('❌ Send OTP error:', err);
      setError(err?.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!emailOtp || emailOtp.length !== 6) {
      setErrors((prev) => ({ ...prev, emailOtp: "Please enter 6-digit OTP" }));
      return;
    }

    setOtpLoading(true);
    setError(null);

    try {
      const response = await api.post('/auth/verify-otp', {
        email: formData.email,
        otp: emailOtp,
      });

      if (response.data.verified) {
        setOtpVerified(true);
        setOtpTimer(0);
        setError(null);
        console.log('✅ Email verified:', response.data);
      }
    } catch (err: any) {
      console.error('❌ Verify OTP error:', err);
      setErrors((prev) => ({ ...prev, emailOtp: err?.response?.data?.message || 'Invalid or expired OTP' }));
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!otpVerified) {
      setError("Please verify your email with OTP before registering");
      return;
    }

    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const { fullName, email, phoneNumber, password, agreement } = formData;
      const driverData = {
        fullName,
        email,
        phoneNumber,
        password,
        agreement: agreement || false,
      };

      // Dedicated driver registration service request
      await authService.driverRegister(driverData);
      setSuccess(true);
      
      // Delays for 1.5 seconds so user views success UI, then switches tabs
      setTimeout(() => {
        login(); 
      }, 1500);

    } catch (err: any) {
      console.error("Driver Registration error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Driver registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (name: keyof DriverFormData, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation errors dynamically when the user modifies a field
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  return {
    formData,
    errors,
    isLoading,
    error,
    success,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    emailOtp,
    setEmailOtp,
    otpSent,
    otpVerified,
    otpLoading,
    otpTimer,
    canResendOtp,
    updateField,
    handleSendOtp,
    handleVerifyOtp,
    handleSubmit,
    navigateToLogin: () => router.replace('/(auth)/login' as any) // Safe layout routing back
  };
};