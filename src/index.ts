// Frontend Components
export { AtoZGoogleLogin } from './components/AtoZGoogleLogin';
export { AtoZGoogleLoginProvider } from './components/AtoZGoogleLoginProvider';
export { AtoZEmailOTP } from './components/AtoZEmailOTP';
export type {
  AtoZGoogleLoginProps,
  AtoZGoogleLoginProviderProps,
  AtoZEmailOTPProps,
  OnSuccessCallback,
  OnErrorCallback,
  OnSendOTPCallback,
  OnVerifyOTPCallback,
  OnOTPSuccessCallback,
  Theme,
  Shape,
} from './types';

// Backend exports are available via package.json exports field
// Import with: import { createAuthServer } from 'atozas-google-login/backend'

