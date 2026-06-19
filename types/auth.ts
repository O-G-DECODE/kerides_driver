// types/auth.ts
export interface RegistrationFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  agreement: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
}