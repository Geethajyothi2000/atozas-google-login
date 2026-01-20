import React, { forwardRef } from 'react';
import { GoogleLogin } from '@react-oauth/google';

/**
 * AtoZGoogleLogin - A reusable Google Login component
 * 
 * @example
 * ```jsx
 * import { GoogleOAuthProvider } from '@react-oauth/google';
 * import { AtoZGoogleLogin } from 'atozas-google-login';
 * 
 * function App() {
 *   return (
 *     <GoogleOAuthProvider clientId="your-client-id">
 *       <AtoZGoogleLogin
 *         onSuccess={(response) => console.log(response)}
 *         onError={(error) => console.error(error)}
 *       />
 *     </GoogleOAuthProvider>
 *   );
 * }
 * ```
 */
export const AtoZGoogleLogin = forwardRef(
  (
    {
      onSuccess,
      onError,
      text = 'Continue with Google',
      theme = 'light',
      shape = 'rectangular',
    },
    ref
  ) => {
    const handleSuccess = (credentialResponse) => {
      try {
        onSuccess?.(credentialResponse);
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Unknown error occurred');
        onError?.(err);
      }
    };

    const handleError = () => {
      const error = new Error('Google login failed');
      onError?.(error);
    };

    return (
      <div ref={ref}>
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={handleError}
          text={text}
          theme={theme}
          shape={shape}
        />
      </div>
    );
  }
);

AtoZGoogleLogin.displayName = 'AtoZGoogleLogin';

