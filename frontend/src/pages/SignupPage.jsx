import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';

/**
 * Validates the signup form fields.
 * @param {{ email: string, password: string, confirmPassword: string }} fields
 * @returns {{ email?: string, password?: string, confirmPassword?: string }}
 */
function validateFields({ email, password, confirmPassword }) {
  const errors = {};

  // Email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.trim()) {
    errors.email = 'Email is required.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  // Password: min 8 chars, at least 1 letter and 1 number
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/[a-zA-Z]/.test(password)) {
    errors.password = 'Password must contain at least one letter.';
  } else if (!/[0-9]/.test(password)) {
    errors.password = 'Password must contain at least one number.';
  }

  // Confirm password
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    // Client-side validation
    const errors = validateFields({ email, password, confirmPassword });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      await register(email, password);
      setSuccessMessage('Account created successfully! Redirecting to login…');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      const message =
        err?.response?.data?.detail ||
        err?.message ||
        'Registration failed. Please try again.';
      setServerError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-night flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-bold text-lamp tracking-tight">
            Margin
          </h1>
          <p className="mt-2 text-foreground-muted text-sm font-body">
            Create your account
          </p>
        </div>

        <Card className="bg-surface border-border">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            {serverError && (
              <Alert
                variant="error"
                description={serverError}
                dismissible
              />
            )}

            {successMessage && (
              <Alert
                variant="success"
                description={successMessage}
              />
            )}

            <FormField
              id="signup-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              error={fieldErrors.email}
              required
              disabled={loading}
            />

            <FormField
              id="signup-password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Min 8 chars, 1 letter & 1 number"
              error={fieldErrors.password}
              required
              disabled={loading}
            />

            <FormField
              id="signup-confirm-password"
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              placeholder="Re-enter your password"
              error={fieldErrors.confirmPassword}
              required
              disabled={loading}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading || !!successMessage}
              className="w-full mt-2"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <LoadingSpinner size="sm" />
                  Creating account…
                </span>
              ) : (
                'Sign Up'
              )}
            </Button>
          </form>
        </Card>

        {/* Sign in link */}
        <p className="mt-6 text-center text-sm text-foreground-muted font-body">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-lamp font-semibold hover:text-primary-300 motion-safe:transition-colors motion-safe:duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
