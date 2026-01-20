# atozas-google-login

A production-ready, reusable Google Login and Email OTP verification component for React applications with **built-in backend server** support.

## Installation

```bash
npm install atozas-google-login
```

## Peer Dependencies

This package requires the following peer dependencies:

- `react` (^18.0.0)
- `react-dom` (^18.0.0)
- `@react-oauth/google` (^0.12.1)

Make sure these are installed in your project:

```bash
npm install react react-dom @react-oauth/google
```

## Usage

### Option 1: Using AtoZGoogleLoginProvider (Recommended - Backend-driven)

The easiest way is to use `AtoZGoogleLoginProvider` which automatically fetches Google Client ID from your backend:

```tsx
import { AtoZGoogleLoginProvider, AtoZGoogleLogin } from 'atozas-google-login';

function App() {
  return (
    <AtoZGoogleLoginProvider apiEndpoint="/api/auth/google-config">
      <AtoZGoogleLogin
        onSuccess={(response) => {
          // Send credential to backend for verification
          fetch('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: response.credential }),
          })
            .then((res) => res.json())
            .then((data) => console.log('User authenticated:', data));
        }}
        onError={(error) => console.error(error)}
      />
    </AtoZGoogleLoginProvider>
  );
}
```

### Option 2: Manual GoogleOAuthProvider Setup

Alternatively, you can wrap your application with `GoogleOAuthProvider` from `@react-oauth/google`:

```tsx
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AtoZGoogleLogin } from 'atozas-google-login';

function App() {
  return (
    <GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">
      <AtoZGoogleLogin
        onSuccess={(response) => console.log(response)}
        onError={(error) => console.error(error)}
      />
    </GoogleOAuthProvider>
  );
}
```

### Using the AtoZGoogleLogin component

```tsx
import { AtoZGoogleLogin } from 'atozas-google-login';

function LoginPage() {
  const handleSuccess = (response) => {
    console.log('Login successful:', response);
    // Handle successful login
  };

  const handleError = (error) => {
    console.error('Login failed:', error);
    // Handle error
  };

  return (
    <AtoZGoogleLogin
      onSuccess={handleSuccess}
      onError={handleError}
    />
  );
}
```

## AtoZGoogleLoginProvider Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `React.ReactNode` | - | **Required** - Components that will use Google OAuth |
| `clientId` | `string` | - | Google Client ID (if provided directly, will not fetch from backend) |
| `apiEndpoint` | `string` | - | Backend API endpoint to fetch Google Client ID. Backend should return: `{ clientId: "..." }` |
| `onError` | `(error: Error) => void` | - | Callback function called when error occurs while fetching client ID |
| `loadingComponent` | `React.ReactNode` | - | Custom loading component to show while fetching client ID |

## AtoZGoogleLogin Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onSuccess` | `(response: CredentialResponse) => void` | - | Callback function called when Google login succeeds |
| `onError` | `(error: Error) => void` | - | Callback function called when Google login fails |
| `text` | `string` | `"Continue with Google"` | Custom text for the button label |
| `theme` | `"light" \| "dark"` | `"light"` | Theme for the Google Login button |
| `shape` | `"rectangular" \| "pill"` | `"rectangular"` | Shape of the Google Login button |

## Complete Example - Using Both Components

Here's a complete example showing how to use both Google Login and Email OTP with backend-driven configuration:

```tsx
import { 
  AtoZGoogleLoginProvider, 
  AtoZGoogleLogin, 
  AtoZEmailOTP 
} from 'atozas-google-login';

function App() {
  const handleGoogleSuccess = async (response) => {
    // Send credential to backend for verification
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: response.credential }),
    });
    
    const data = await res.json();
    if (data.token) {
      localStorage.setItem('authToken', data.token);
      window.location.href = '/dashboard';
    }
  };

  const handleOTPSuccess = (data) => {
    if (data.token) {
      localStorage.setItem('authToken', data.token);
      window.location.href = '/dashboard';
    }
  };

  return (
    <AtoZGoogleLoginProvider apiEndpoint="/api/auth/google-config">
      <div className="app">
        <h1>Welcome - Choose Login Method</h1>
        
        {/* Google Login */}
        <div style={{ marginBottom: '30px' }}>
          <h2>Login with Google</h2>
          <AtoZGoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={(error) => console.error('Google login error:', error)}
            text="Continue with Google"
            theme="dark"
            shape="pill"
          />
        </div>

        {/* Email OTP Login */}
        <div>
          <h2>Login with Email OTP</h2>
          <AtoZEmailOTP
            apiEndpoint="/api/auth/otp"
            onSuccess={handleOTPSuccess}
            onError={(error) => console.error('OTP error:', error)}
            theme="dark"
          />
        </div>
      </div>
    </AtoZGoogleLoginProvider>
  );
}

export default App;
```

## Email OTP Verification

The package includes an Email OTP verification component for secure email-based authentication with backend SMTP support.

### Usage with API Endpoints (Recommended)

The simplest way - just provide API endpoints and the component handles the rest:

```tsx
import { AtoZEmailOTP } from 'atozas-google-login';

function LoginPage() {
  return (
    <AtoZEmailOTP
      apiEndpoint="/api/auth/otp"
      onSuccess={(data) => {
        console.log('OTP verified successfully:', data);
        // Handle successful verification (e.g., redirect, set auth token)
        localStorage.setItem('authToken', data.token);
        window.location.href = '/dashboard';
      }}
      onError={(error) => console.error('OTP error:', error)}
    />
  );
}
```

### Usage with Custom Callbacks

For more control, use custom callbacks:

```tsx
import { AtoZEmailOTP } from 'atozas-google-login';

function LoginPage() {
  const handleSendOTP = async (email) => {
    const response = await fetch('/api/auth/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send OTP');
    }
    
    return response.json();
  };

  const handleVerifyOTP = async (email, otp) => {
    const response = await fetch('/api/auth/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Invalid OTP');
    }
    
    return response.json();
  };

  return (
    <AtoZEmailOTP
      onSendOTP={handleSendOTP}
      onVerifyOTP={handleVerifyOTP}
      onSuccess={(data) => {
        console.log('OTP verified successfully:', data);
        localStorage.setItem('authToken', data.token);
      }}
      onError={(error) => console.error('OTP error:', error)}
    />
  );
}
```

### Email OTP Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onSendOTP` | `(email: string) => Promise<any>` | - | Callback function to send OTP to email. If not provided, will use `sendOTPEndpoint` or `apiEndpoint` |
| `onVerifyOTP` | `(email: string, otp: string) => Promise<any>` | - | Callback function to verify OTP. If not provided, will use `verifyOTPEndpoint` or `apiEndpoint` |
| `apiEndpoint` | `string` | - | Base API endpoint for OTP operations. Will be used as: `${apiEndpoint}/send-otp` and `${apiEndpoint}/verify-otp` |
| `sendOTPEndpoint` | `string` | - | Specific API endpoint for sending OTP (overrides `apiEndpoint` for send operation) |
| `verifyOTPEndpoint` | `string` | - | Specific API endpoint for verifying OTP (overrides `apiEndpoint` for verify operation) |
| `onSuccess` | `(data: any) => void` | - | Callback function called when OTP verification succeeds |
| `onError` | `(error: Error) => void` | - | Callback function called when an error occurs |
| `otpLength` | `number` | `6` | Length of the OTP code |
| `emailPlaceholder` | `string` | `"Enter your email"` | Placeholder text for email input |
| `buttonText` | `string` | `"Send OTP"` | Text for the send OTP button |
| `verifyButtonText` | `string` | `"Verify OTP"` | Text for the verify OTP button |
| `resendButtonText` | `string` | `"Resend OTP"` | Text for the resend OTP button |
| `resendCooldown` | `number` | `60` | Cooldown time in seconds before allowing resend |
| `theme` | `"light" \| "dark"` | `"light"` | Theme for the component |
| `className` | `string` | - | Additional CSS class name |

### Email OTP Features

- ✅ Email validation
- ✅ 6-digit OTP input with auto-focus
- ✅ Paste support for OTP codes
- ✅ Resend OTP with cooldown timer
- ✅ Loading states for send and verify
- ✅ Error handling and display
- ✅ Light and dark themes
- ✅ Fully accessible and keyboard navigation
- ✅ TypeScript support

### Email OTP Example

```tsx
import { AtoZEmailOTP } from 'atozas-google-login';

function App() {
  const handleSendOTP = async (email) => {
    const response = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send OTP');
    }
    
    return response.json();
  };

  const handleVerifyOTP = async (email, otp) => {
    const response = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Invalid OTP');
    }
    
    const data = await response.json();
    // Store auth token, redirect, etc.
    localStorage.setItem('authToken', data.token);
    return data;
  };

  const handleSuccess = (data) => {
    console.log('User authenticated:', data);
    // Redirect to dashboard or home page
    window.location.href = '/dashboard';
  };

  return (
    <div className="app">
      <h1>Login with Email OTP</h1>
      <AtoZEmailOTP
        onSendOTP={handleSendOTP}
        onVerifyOTP={handleVerifyOTP}
        onSuccess={handleSuccess}
        onError={(error) => console.error(error)}
        theme="dark"
        otpLength={6}
      />
    </div>
  );
}
```

## Backend Implementation (Built-in)

This package includes a **complete backend server** with all necessary endpoints. You can use it directly or integrate it into your existing Express app.

### Option 1: Use Built-in Standalone Server

#### 1. Environment Variables (.env)

Create a `.env` file in your project root:

```env
# SMTP Configuration for Gmail
SMTP_NAME=Your App Name
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_EMAIL=your-email@gmail.com
SMTP_EMAIL_PASSWORD=your-app-password

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Server Port (optional)
PORT=3000
```

**Note:** For Gmail, you need to use an [App Password](https://support.google.com/accounts/answer/185833) instead of your regular password.

#### 2. Start the Built-in Server

```bash
# Option A: Using npm script (if installed in your project)
npm run server

# Option B: Using the package's server script
node node_modules/atozas-google-login/src/backend/server.js

# Option C: Copy example-server.js to your project and run
node example-server.js
```

The server will start on port 3000 (or the port specified in `PORT` environment variable) with all endpoints ready:
- `GET /api/auth/google-config` - Returns Google Client ID
- `POST /api/auth/otp/send` - Sends OTP via email
- `POST /api/auth/otp/verify` - Verifies OTP
- `POST /api/auth/google` - Verifies Google OAuth credential

### Option 2: Integrate into Your Existing Express App

If you already have an Express app, you can integrate the backend routes:

```javascript
import express from 'express';
import { createAuthServer } from 'atozas-google-login/backend';

const app = express();

// Your existing routes
app.get('/', (req, res) => {
  res.json({ message: 'My App' });
});

// Add auth routes
const authApp = createAuthServer({
  smtpConfig: {
    name: process.env.SMTP_NAME,
    server: process.env.SMTP_SERVER,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE,
    email: process.env.SMTP_EMAIL,
    password: process.env.SMTP_EMAIL_PASSWORD,
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
});

// Mount auth routes
app.use(authApp);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### Option 3: Use Individual Routes

You can also use individual route creators:

```javascript
import express from 'express';
import { 
  createGoogleConfigRouter,
  createOTPRouter,
  createGoogleAuthRouter,
  createSMTPTransporter,
  createOTPStore
} from 'atozas-google-login/backend';

const app = express();
app.use(express.json());

// Create OTP store (use Redis in production)
const otpStore = createOTPStore();

// Create SMTP transporter
const smtpConfig = {
  name: process.env.SMTP_NAME,
  server: process.env.SMTP_SERVER,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE,
  email: process.env.SMTP_EMAIL,
  password: process.env.SMTP_EMAIL_PASSWORD,
};

// Add routes
app.use('/api/auth/google-config', createGoogleConfigRouter({
  googleClientId: process.env.GOOGLE_CLIENT_ID
}));

app.use('/api/auth/otp', createOTPRouter({
  smtpConfig,
  otpStore,
  otpExpiryMinutes: 10
}));

app.use('/api/auth/google', createGoogleAuthRouter({
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET
}));

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### Backend API Endpoints

All endpoints are available at `/api/auth/`:

1. **GET /api/auth/google-config**
   - Returns: `{ clientId: "..." }`

2. **POST /api/auth/otp/send**
   - Body: `{ email: "user@example.com" }`
   - Returns: `{ success: true, message: "OTP sent successfully" }`

3. **POST /api/auth/otp/verify**
   - Body: `{ email: "user@example.com", otp: "123456" }`
   - Returns: `{ success: true, token: "...", user: { email: "..." } }`

4. **POST /api/auth/google**
   - Body: `{ credential: "google-jwt-token" }`
   - Returns: `{ success: true, token: "...", user: { email: "...", name: "...", picture: "..." } }`

If you use the base `apiEndpoint` prop, the component will automatically call:
- `${apiEndpoint}/send-otp` for sending OTP
- `${apiEndpoint}/verify-otp` for verifying OTP

```tsx
<AtoZEmailOTP
  apiEndpoint="/api/auth/otp"
  onSuccess={(data) => console.log('Success:', data)}
/>
```

## TypeScript Support

This package includes TypeScript definitions. You can import types directly:

```tsx
import type {
  AtoZGoogleLoginProps,
  AtoZEmailOTPProps,
  OnSuccessCallback,
  OnErrorCallback,
  OnSendOTPCallback,
  OnVerifyOTPCallback,
  OnOTPSuccessCallback,
  Theme,
  Shape,
} from 'atozas-google-login';
```

## Getting a Google Client ID

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" and create an OAuth 2.0 Client ID
5. Add authorized JavaScript origins and redirect URIs
6. Copy your Client ID and use it in `GoogleOAuthProvider`

## Publishing

To publish this package to npm (with 2FA enabled):

### Option 1: Using npm login (Recommended for manual publishing)
```bash
npm login
```
This will prompt you for:
- Username
- Password
- Email
- **2FA code (OTP)** - Enter the code from your authenticator app

After successful login, publish:
```bash
npm publish
# or
npm run publish:public
```

**Note:** The 404 error on first publish is normal - it means the package doesn't exist yet in the registry.

### Option 2: Using Granular Access Token with Bypass 2FA (Recommended for automation)
Even with 2FA enabled, you can create a token that bypasses 2FA for automated publishing:

1. Create a granular access token at https://www.npmjs.com/settings/YOUR_USERNAME/tokens
   - Select "Granular Access Token"
   - Choose "Publish" permission
   - **Enable "Bypass 2FA" option** (this allows publishing without entering 2FA code each time)
2. Set the token as environment variable:
   ```bash
   # Windows (CMD)
   set NPM_TOKEN=your_token_here
   
   # Windows (PowerShell)
   $env:NPM_TOKEN="your_token_here"
   
   # Linux/Mac
   export NPM_TOKEN=your_token_here
   ```
3. Publish:
   ```bash
   npm publish
   # or
   npm run publish:public
   ```

### Troubleshooting
- **"Access token expired"**: Run `npm login` again (will prompt for 2FA code)
- **"404 Not Found"**: This is normal for first-time publishing - the package doesn't exist yet
- **"403 Forbidden - Two-factor authentication required"**: Use `npm login` and enter your 2FA code, or use a granular access token with "Bypass 2FA" enabled

## License

MIT

