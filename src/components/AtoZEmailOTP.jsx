import React, { useState, useRef, useEffect, forwardRef } from 'react';

/**
 * AtoZEmailOTP - A reusable Email OTP verification component
 * 
 * @example
 * ```jsx
 * import { AtoZEmailOTP } from 'atozas-google-login';
 * 
 * function App() {
 *   const handleSendOTP = async (email) => {
 *     // Call your backend API to send OTP
 *     const response = await fetch('/api/send-otp', {
 *       method: 'POST',
 *       headers: { 'Content-Type': 'application/json' },
 *       body: JSON.stringify({ email }),
 *     });
 *     return response.json();
 *   };
 * 
 *   const handleVerifyOTP = async (email, otp) => {
 *     // Call your backend API to verify OTP
 *     const response = await fetch('/api/verify-otp', {
 *       method: 'POST',
 *       headers: { 'Content-Type': 'application/json' },
 *       body: JSON.stringify({ email, otp }),
 *     });
 *     return response.json();
 *   };
 * 
 *   return (
 *     <AtoZEmailOTP
 *       onSendOTP={handleSendOTP}
 *       onVerifyOTP={handleVerifyOTP}
 *       onSuccess={(data) => console.log('Verified:', data)}
 *       onError={(error) => console.error(error)}
 *     />
 *   );
 * }
 * ```
 */
export const AtoZEmailOTP = forwardRef(
  (
    {
      onSendOTP,
      onVerifyOTP,
      onSuccess,
      onError,
      apiEndpoint,
      sendOTPEndpoint,
      verifyOTPEndpoint,
      otpLength = 6,
      emailPlaceholder = 'Enter your email',
      buttonText = 'Send OTP',
      verifyButtonText = 'Verify OTP',
      resendButtonText = 'Resend OTP',
      resendCooldown = 60, // seconds
      theme = 'light',
      className = '',
    },
    ref
  ) => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(Array(otpLength).fill(''));
    const [isEmailSent, setIsEmailSent] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [error, setError] = useState('');
    const otpInputRefs = useRef([]);

    // Resend timer countdown
    useEffect(() => {
      if (resendTimer > 0) {
        const timer = setTimeout(() => {
          setResendTimer(resendTimer - 1);
        }, 1000);
        return () => clearTimeout(timer);
      }
    }, [resendTimer]);

    // Focus first OTP input when email is sent
    useEffect(() => {
      if (isEmailSent && otpInputRefs.current[0]) {
        otpInputRefs.current[0].focus();
      }
    }, [isEmailSent]);

    const validateEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    const handleSendOTP = async () => {
      setError('');
      
      if (!email.trim()) {
        setError('Please enter your email address');
        return;
      }

      if (!validateEmail(email)) {
        setError('Please enter a valid email address');
        return;
      }

      setIsLoading(true);
      try {
        // If onSendOTP callback is provided, use it
        if (onSendOTP) {
          await onSendOTP(email);
        } 
        // Otherwise, use default API endpoint
        else if (sendOTPEndpoint || apiEndpoint) {
          const endpoint = sendOTPEndpoint || `${apiEndpoint}/send-otp`;
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to send OTP');
          }
          
          await response.json();
        } else {
          throw new Error('Either onSendOTP callback or API endpoint must be provided');
        }
        
        setIsEmailSent(true);
        setResendTimer(resendCooldown);
        setError('');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to send OTP';
        setError(errorMessage);
        onError?.(err instanceof Error ? err : new Error(errorMessage));
      } finally {
        setIsLoading(false);
      }
    };

    const handleResendOTP = async () => {
      if (resendTimer > 0) return;
      setOtp(Array(otpLength).fill(''));
      await handleSendOTP();
    };

    const handleOtpChange = (index, value) => {
      if (!/^\d*$/.test(value)) return; // Only allow digits

      const newOtp = [...otp];
      newOtp[index] = value.slice(-1); // Only take the last character
      setOtp(newOtp);
      setError('');

      // Auto-focus next input
      if (value && index < otpLength - 1) {
        otpInputRefs.current[index + 1]?.focus();
      }
    };

    const handleOtpKeyDown = (index, e) => {
      if (e.key === 'Backspace' && !otp[index] && index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e) => {
      e.preventDefault();
      const pastedData = e.clipboardData.getData('text').trim();
      if (/^\d+$/.test(pastedData) && pastedData.length === otpLength) {
        const newOtp = pastedData.split('').slice(0, otpLength);
        setOtp(newOtp);
        otpInputRefs.current[otpLength - 1]?.focus();
        setError('');
      }
    };

    const handleVerifyOTP = async () => {
      const otpString = otp.join('');
      
      if (otpString.length !== otpLength) {
        setError(`Please enter all ${otpLength} digits`);
        return;
      }

      setIsVerifying(true);
      setError('');
      
      try {
        // If onVerifyOTP callback is provided, use it
        if (onVerifyOTP) {
          const result = await onVerifyOTP(email, otpString);
          onSuccess?.(result);
        }
        // Otherwise, use default API endpoint
        else if (verifyOTPEndpoint || apiEndpoint) {
          const endpoint = verifyOTPEndpoint || `${apiEndpoint}/verify-otp`;
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp: otpString }),
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Invalid OTP');
          }
          
          const result = await response.json();
          onSuccess?.(result);
        } else {
          throw new Error('Either onVerifyOTP callback or API endpoint must be provided');
        }
        
        setError('');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Invalid OTP';
        setError(errorMessage);
        onError?.(err instanceof Error ? err : new Error(errorMessage));
        // Clear OTP on error
        setOtp(Array(otpLength).fill(''));
        otpInputRefs.current[0]?.focus();
      } finally {
        setIsVerifying(false);
      }
    };

    const handleKeyPress = (e) => {
      if (e.key === 'Enter') {
        if (!isEmailSent) {
          handleSendOTP();
        } else {
          handleVerifyOTP();
        }
      }
    };

    const themeStyles = {
      light: {
        container: { backgroundColor: '#ffffff', color: '#000000' },
        input: {
          borderColor: '#d1d5db',
          backgroundColor: '#ffffff',
          color: '#000000',
        },
        button: {
          backgroundColor: '#4285f4',
          color: '#ffffff',
        },
        buttonHover: { backgroundColor: '#357ae8' },
        error: { color: '#dc2626' },
      },
      dark: {
        container: { backgroundColor: '#1f2937', color: '#ffffff' },
        input: {
          borderColor: '#4b5563',
          backgroundColor: '#374151',
          color: '#ffffff',
        },
        button: {
          backgroundColor: '#4285f4',
          color: '#ffffff',
        },
        buttonHover: { backgroundColor: '#357ae8' },
        error: { color: '#ef4444' },
      },
    };

    const styles = themeStyles[theme] || themeStyles.light;

    return (
      <div
        ref={ref}
        className={className}
        style={{
          ...styles.container,
          padding: '24px',
          borderRadius: '8px',
          maxWidth: '400px',
          margin: '0 auto',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="email-input"
            style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
            }}
          >
            Email Address
          </label>
          <input
            id="email-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
            onKeyPress={handleKeyPress}
            placeholder={emailPlaceholder}
            disabled={isEmailSent || isLoading}
            style={{
              ...styles.input,
              width: '100%',
              padding: '12px',
              borderRadius: '4px',
              fontSize: '16px',
              border: `1px solid ${styles.input.borderColor}`,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {!isEmailSent ? (
          <button
            onClick={handleSendOTP}
            disabled={isLoading || !email.trim()}
            style={{
              ...styles.button,
              width: '100%',
              padding: '12px',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: '500',
              border: 'none',
              cursor: isLoading || !email.trim() ? 'not-allowed' : 'pointer',
              opacity: isLoading || !email.trim() ? 0.6 : 1,
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isLoading && email.trim()) {
                e.target.style.backgroundColor = styles.buttonHover.backgroundColor;
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = styles.button.backgroundColor;
            }}
          >
            {isLoading ? 'Sending...' : buttonText}
          </button>
        ) : (
          <>
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                }}
              >
                Enter OTP
              </label>
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'center',
                  marginBottom: '8px',
                }}
                onPaste={handlePaste}
              >
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (otpInputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onKeyPress={handleKeyPress}
                    style={{
                      ...styles.input,
                      width: '48px',
                      height: '48px',
                      textAlign: 'center',
                      fontSize: '20px',
                      fontWeight: '600',
                      border: `2px solid ${styles.input.borderColor}`,
                      borderRadius: '4px',
                      outline: 'none',
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: styles.input.color,
                  opacity: 0.7,
                  textAlign: 'center',
                  marginTop: '8px',
                }}
              >
                OTP sent to {email}
              </div>
            </div>

            <button
              onClick={handleVerifyOTP}
              disabled={isVerifying || otp.join('').length !== otpLength}
              style={{
                ...styles.button,
                width: '100%',
                padding: '12px',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: '500',
                border: 'none',
                cursor:
                  isVerifying || otp.join('').length !== otpLength
                    ? 'not-allowed'
                    : 'pointer',
                opacity:
                  isVerifying || otp.join('').length !== otpLength ? 0.6 : 1,
                marginBottom: '12px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isVerifying && otp.join('').length === otpLength) {
                  e.target.style.backgroundColor = styles.buttonHover.backgroundColor;
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = styles.button.backgroundColor;
              }}
            >
              {isVerifying ? 'Verifying...' : verifyButtonText}
            </button>

            <button
              onClick={handleResendOTP}
              disabled={resendTimer > 0}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: 'transparent',
                color: styles.button.backgroundColor,
                border: `1px solid ${styles.button.backgroundColor}`,
                cursor: resendTimer > 0 ? 'not-allowed' : 'pointer',
                opacity: resendTimer > 0 ? 0.5 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              {resendTimer > 0
                ? `${resendButtonText} (${resendTimer}s)`
                : resendButtonText}
            </button>
          </>
        )}

        {error && (
          <div
            style={{
              marginTop: '12px',
              padding: '8px',
              borderRadius: '4px',
              backgroundColor: theme === 'dark' ? '#7f1d1d' : '#fee2e2',
              color: styles.error.color,
              fontSize: '14px',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}
      </div>
    );
  }
);

AtoZEmailOTP.displayName = 'AtoZEmailOTP';

