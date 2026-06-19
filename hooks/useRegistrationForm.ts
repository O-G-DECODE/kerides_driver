// hooks/useRegistrationForm.ts
import { useState, useEffect } from "react";
import { useAuth } from "@/app/_layout"; // Clean path alias integration
import { RegistrationFormData } from "../types/auth";
import api from "../services/api";
import authService from "../services/authServices";

interface UseRegistrationProps {
  loginLink: string;
}

export function useRegistrationForm({ loginLink }: UseRegistrationProps) {
  const { login } = useAuth(); // Hook into global layout auth switch state
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [formData, setFormData] = useState<RegistrationFormData>({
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

  // Timer countdown effect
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

  const handleInputChange = (name: keyof RegistrationFormData, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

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
      newErrors.password = "Password must contain uppercase, lowercase, and a number";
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

  const handleSendOtp = async () => {
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email address first" }));
      return;
    }

    setOtpLoading(true);
    setError(null);

    try {
      await api.post('/auth/send-otp', { email: formData.email });
      setOtpSent(true);
      setOtpTimer(180);
      setCanResendOtp(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!emailOtp || emailOtp.length !== 6) {
      setErrors((prev) => ({ ...prev, emailOtp: "Please enter a 6-digit OTP" }));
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
      }
    } catch (err: any) {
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
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        agreement: formData.agreement,
      };

      // Exclusively hitting the driver endpoint now
      await authService.driverRegister(payload);

      setSuccess(true);
      
      // Delays briefly so user views the success message before transition
      setTimeout(() => {
        login(); // Flipping auth state automatically forces transition to /(tabs)
      }, 1500);

    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Driver registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    formData,
    errors,
    isLoading,
    error,
    success,
    emailOtp,
    setEmailOtp,
    otpSent,
    otpVerified,
    otpLoading,
    otpTimer,
    canResendOtp,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    handleInputChange,
    handleSendOtp,
    handleVerifyOtp,
    handleSubmit,
  };
}