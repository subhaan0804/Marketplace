/**
 * Auth Service - Backend API integration
 * This file contains functions to communicate with the backend authentication service
 */

import axiosInstance from '../config/axios';
import { API_ENDPOINTS } from '../config/api';

// Signup function to register new users
// export const signUp = async (userData) => {
//   try {
//     // Prepare the data for backend format
//     const signupData = {
//       username: userData.username,
//       email: userData.email,
//       password: userData.password,
//       reenter_password: userData.confirmPassword,
//       phoneno: userData.phoneNumber
//     };

//     const response = await axiosInstance.post(API_ENDPOINTS.AUTH.SIGNUP, signupData);
    
//     return {
//       success: true,
//       user: response.data
//     };
//   } catch (error) {
//     console.error('Signup error:', error.response?.data || error.message);
//     return {
//       success: false,
//       error: error.response?.data?.error || 'An error occurred during signup'
//     };
//   }
// };

// Login function to authenticate users
// export const signIn = async (credentials) => {
//   try {
//     const response = await axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, {
//       email: credentials.email,
//       password: credentials.password,
//     });
    
//     return {
//       success: true,
//       user: response.data
//     };
//   } catch (error) {
//     console.error('Login error:', error.response?.data || error.message);
//     return {
//       success: false,
//       error: error.response?.data?.error || 'An error occurred during login'
//     };
//   }
// };

// Placeholder for OTP verification
// export const verifyOTP = async (email, otp) => {
//   // This will be replaced with actual API calls to your backend
//   console.log('Verifying OTP for user:', email, otp);
  
//   // Simulate API call
//   return new Promise((resolve) => {
//     setTimeout(() => {
//       resolve({
//         success: true,
//         token: 'mock-auth-token',
//       });
//     }, 1000);
//   });
// };

// Password reset request
// export const resetPassword = async (email) => {
//   try {
//     const response = await axiosInstance.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { email });
    
//     return {
//       success: true,
//       message: response.data.message || 'Password reset email sent'
//     };
//   } catch (error) {
//     console.error('Password reset error:', error.response?.data || error.message);
//     return {
//       success: false,
//       error: error.response?.data?.error || 'Password reset request failed'
//     };
//   }
// };

// Social authentication
// TODO: This function will need to be refactored if implementing client-side Firebase social auth.
// The backend might only need to verify an ID token from Firebase.
export const socialAuth = async (provider, idToken) => {
  try {
    const response = await axiosInstance.post(API_ENDPOINTS.AUTH.GOOGLE_LOGIN, { 
      idToken,
      provider 
    });
    
    return {
      success: true,
      user: response.data
    };
  } catch (error) {
    console.error('Social auth error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.error || 'Social authentication failed'
    };
  }
};

// Logout function
// export const logout = async () => {
//   try {
//     await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
    
//     // Clear local storage - Firebase handles its own session, this might be redundant or handled differently
//     localStorage.removeItem('authUser');
//     localStorage.removeItem('authToken');
    
//     return {
//       success: true
//     };
//   } catch (error) {
//     console.error('Logout error:', error.response?.data || error.message);
//     return {
//       success: false,
//       error: error.response?.data?.error || 'Logout failed'
//     };
//   }
// };
