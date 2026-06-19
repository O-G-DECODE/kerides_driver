// hooks/useDriverLogin.ts
import { useState } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../app/_layout"; // Global auth context trigger
import authService, { type LoginCredentials } from "../services/authServices";

export const useDriverLogin = () => {
  const router = useRouter();
  const { login } = useAuth(); // Updates app/_layout.tsx status to true

  const [formData, setFormData] = useState<LoginCredentials>({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const updateField = (name: keyof LoginCredentials, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError(null);
  };

  const validateForm = (): boolean => {
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await authService.driverLogin(formData);

      if (res && res.accessToken) {
        const actualRole = res.user.role?.toUpperCase();

        // Guard against other role entries on the driver client app
        if (actualRole !== "DRIVER") {
          console.error("❌ Role mismatch: Expected DRIVER but got:", actualRole);
          await authService.clearAuth();
          setError("This is a user account. Please use the correct login application.");
          return;
        }

        console.log("✅ Driver login authenticated and verified.");
        
        // Triggers automated layout navigation change to /(tabs) inside app/_layout.tsx
        login();
      } else {
        setError("Login failed - invalid response from server");
      }
    } catch (err: any) {
      console.error("❌ Login error:", err);
      setError(err?.response?.data?.message || err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    showPassword,
    setShowPassword,
    error,
    loading,
    updateField,
    handleSubmit,
    navigateToRegister: () => router.replace('/(auth)/register' as any),
    navigateToForgotPassword: () => router.push('/(auth)/forgot-password' as any),
  };
};