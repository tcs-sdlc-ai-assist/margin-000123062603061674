import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import LoadingSpinner from '../components/ui/LoadingSpinner';

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/library');
    } catch (err) {
      const message =
        err?.response?.data?.detail ||
        err?.message ||
        'Login failed. Please check your credentials and try again.';
      setError(message);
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
            Sign in to your account
          </p>
        </div>

        <Card className="bg-surface border-border">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            {error && (
              <Alert
                variant="error"
                description={error}
                dismissible
              />
            )}

            <FormField
              id="login-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={loading}
            />

            <FormField
              id="login-password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading}
              className="w-full mt-2"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <LoadingSpinner size="sm" />
                  Signing in…
                </span>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-5 rounded-lg bg-night/50 border border-border px-4 py-3">
            <p className="text-xs text-foreground-muted leading-relaxed">
              <span className="font-semibold text-foreground">Demo:</span>{' '}
              test@margin.app / Password123!
            </p>
          </div>
        </Card>

        {/* Sign up link */}
        <p className="mt-6 text-center text-sm text-foreground-muted font-body">
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            className="text-lamp font-semibold hover:text-primary-300 motion-safe:transition-colors motion-safe:duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
