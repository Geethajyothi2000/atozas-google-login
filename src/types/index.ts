import { CredentialResponse } from '@react-oauth/google';
import React from 'react';

/**
 * Callback function called when Google login succeeds
 * @param response - The credential response from Google OAuth
 */
export type OnSuccessCallback = (response: CredentialResponse) => void;

/**
 * Callback function called when Google login fails
 * @param error - The error object
 */
export type OnErrorCallback = (error: Error) => void;

/**
 * Theme options for the Google Login button
 */
export type Theme = 'light' | 'dark';

/**
 * Shape options for the Google Login button
 */
export type Shape = 'rectangular' | 'pill';

/**
 * Callback function called when OTP needs to be sent to email
 * @param email - The email address to send OTP to
 * @returns Promise that resolves when OTP is sent
 */
export type OnSendOTPCallback = (email: string) => Promise<any>;

/**
 * Callback function called when OTP needs to be verified
 * @param email - The email address
 * @param otp - The OTP code entered by user
 * @returns Promise that resolves with verification result
 */
export type OnVerifyOTPCallback = (email: string, otp: string) => Promise<any>;

/**
 * Callback function called when OTP verification succeeds
 * @param data - The result data from verification
 */
export type OnOTPSuccessCallback = (data: any) => void;

/**
 * Props for the AtoZGoogleLogin component
 */
export interface AtoZGoogleLoginProps {
  /**
   * Callback function called when Google login succeeds
   */
  onSuccess?: OnSuccessCallback;

  /**
   * Callback function called when Google login fails
   */
  onError?: OnErrorCallback;

  /**
   * Custom text for the button label
   * @default "Sign in with Google"
   */
  text?: string;

  /**
   * Theme for the Google Login button
   * @default "light"
   */
  theme?: Theme;

  /**
   * Shape of the Google Login button
   * @default "rectangular"
   */
  shape?: Shape;
}

/**
 * Props for the AtoZGoogleLoginProvider component
 */
export interface AtoZGoogleLoginProviderProps {
  /**
   * Children components that will use Google OAuth
   */
  children: React.ReactNode;

  /**
   * Google Client ID (if provided directly, will not fetch from backend)
   */
  clientId?: string;

  /**
   * Backend API endpoint to fetch Google Client ID
   * Backend should return: { clientId: "..." } or { googleClientId: "..." }
   */
  apiEndpoint?: string;

  /**
   * Callback function called when error occurs while fetching client ID
   */
  onError?: OnErrorCallback;

  /**
   * Custom loading component to show while fetching client ID
   */
  loadingComponent?: React.ReactNode;

  /**
   * Additional props to pass to GoogleOAuthProvider
   */
  [key: string]: any;
}

/**
 * Props for the AtoZEmailOTP component
 */
export interface AtoZEmailOTPProps {
  /**
   * Callback function called when OTP needs to be sent to email
   * This should call your backend API to send OTP
   * If not provided, will use sendOTPEndpoint or apiEndpoint
   */
  onSendOTP?: OnSendOTPCallback;

  /**
   * Callback function called when OTP needs to be verified
   * This should call your backend API to verify OTP
   * If not provided, will use verifyOTPEndpoint or apiEndpoint
   */
  onVerifyOTP?: OnVerifyOTPCallback;

  /**
   * Base API endpoint for OTP operations
   * Will be used as: ${apiEndpoint}/send-otp and ${apiEndpoint}/verify-otp
   */
  apiEndpoint?: string;

  /**
   * Specific API endpoint for sending OTP
   * Overrides apiEndpoint for send operation
   */
  sendOTPEndpoint?: string;

  /**
   * Specific API endpoint for verifying OTP
   * Overrides apiEndpoint for verify operation
   */
  verifyOTPEndpoint?: string;

  /**
   * Callback function called when OTP verification succeeds
   */
  onSuccess?: OnOTPSuccessCallback;

  /**
   * Callback function called when an error occurs
   */
  onError?: OnErrorCallback;

  /**
   * Length of the OTP code
   * @default 6
   */
  otpLength?: number;

  /**
   * Placeholder text for email input
   * @default "Enter your email"
   */
  emailPlaceholder?: string;

  /**
   * Text for the send OTP button
   * @default "Send OTP"
   */
  buttonText?: string;

  /**
   * Text for the verify OTP button
   * @default "Verify OTP"
   */
  verifyButtonText?: string;

  /**
   * Text for the resend OTP button
   * @default "Resend OTP"
   */
  resendButtonText?: string;

  /**
   * Cooldown time in seconds before allowing resend
   * @default 60
   */
  resendCooldown?: number;

  /**
   * Theme for the component
   * @default "light"
   */
  theme?: Theme;

  /**
   * Additional CSS class name
   */
  className?: string;
}

