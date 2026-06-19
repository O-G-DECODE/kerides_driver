// services/authServices.ts
import api from './api'; 
import { RegistrationFormData, AuthResponse } from '../types/auth';

/**
 * Service handling all authentication related network requests.
 * Completely separated from the UI logic.
 */
export const authService = {
  /**
   * Registers a standard passenger/user account
   * @param data RegistrationFormData extracted from the form state
   */
  async userRegister(data: Omit<RegistrationFormData, 'confirmPassword'>): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/user/register', data);
      return response.data;
    } catch (error: any) {
      // Propagate the specific backend server message down to our ViewModel hook
      throw new Error(error?.response?.data?.message || 'User registration failed.');
    }
  },

  /**
   * Registers a transport/driver account
   * @param data RegistrationFormData extracted from the form state
   */
  async driverRegister(data: Omit<RegistrationFormData, 'confirmPassword'>): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/driver/register', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error?.response?.data?.message || 'Driver registration failed.');
    }
  },
};

export default authService;