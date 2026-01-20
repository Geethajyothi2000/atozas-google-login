import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';

/**
 * AtoZGoogleLoginProvider - Provider component that fetches Google Client ID from backend
 * 
 * @example
 * ```jsx
 * import { AtoZGoogleLoginProvider, AtoZGoogleLogin } from 'atozas-google-login';
 * 
 * function App() {
 *   return (
 *     <AtoZGoogleLoginProvider
 *       apiEndpoint="/api/auth/google-config"
 *       onError={(error) => console.error(error)}
 *     >
 *       <AtoZGoogleLogin
 *         onSuccess={(response) => console.log(response)}
 *         onError={(error) => console.error(error)}
 *       />
 *     </AtoZGoogleLoginProvider>
 *   );
 * }
 * ```
 */
export const AtoZGoogleLoginProvider = ({
  children,
  clientId,
  apiEndpoint,
  onError,
  loadingComponent,
  ...googleOAuthProviderProps
}) => {
  const [fetchedClientId, setFetchedClientId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If clientId is provided directly, use it
    if (clientId) {
      setFetchedClientId(clientId);
      return;
    }

    // If apiEndpoint is provided, fetch client ID from backend
    if (apiEndpoint) {
      setIsLoading(true);
      setError(null);

      fetch(apiEndpoint)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Failed to fetch Google config: ${response.statusText}`);
          }
          return response.json();
        })
        .then((data) => {
          // Backend should return { clientId: "..." } or { googleClientId: "..." }
          const id = data.clientId || data.googleClientId || data.GOOGLE_CLIENT_ID;
          if (!id) {
            throw new Error('Google Client ID not found in backend response');
          }
          setFetchedClientId(id);
          setIsLoading(false);
        })
        .catch((err) => {
          const errorMessage = err instanceof Error ? err.message : 'Failed to fetch Google Client ID';
          setError(err);
          setIsLoading(false);
          onError?.(err instanceof Error ? err : new Error(errorMessage));
        });
    } else {
      // No clientId and no apiEndpoint - show error
      const err = new Error('Either clientId or apiEndpoint must be provided');
      setError(err);
      onError?.(err);
    }
  }, [clientId, apiEndpoint, onError]);

  // Show loading state
  if (isLoading) {
    return loadingComponent || <div>Loading Google Login...</div>;
  }

  // Show error state
  if (error || !fetchedClientId) {
    return (
      <div style={{ color: 'red', padding: '10px' }}>
        {error?.message || 'Google Client ID is required'}
      </div>
    );
  }

  // Render GoogleOAuthProvider with fetched client ID
  return (
    <GoogleOAuthProvider clientId={fetchedClientId} {...googleOAuthProviderProps}>
      {children}
    </GoogleOAuthProvider>
  );
};

AtoZGoogleLoginProvider.displayName = 'AtoZGoogleLoginProvider';

