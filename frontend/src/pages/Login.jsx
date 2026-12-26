import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';
import { PrimaryButton } from '../components/common/Buttons';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const destination = location.state?.from || '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : destination} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const signedIn = await login(values);
      toast.success(`Welcome back, ${signedIn.name.split(' ')[0]}!`);
      navigate(signedIn.role === 'admin' ? '/admin' : destination, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="page-container flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface-card p-7 sm:p-9 shadow-card">
        <div className="text-center">
          <div className="flex justify-center">
            <Logo />
          </div>
          <h1 className="mt-6 font-display text-[26px] font-bold text-ink-primary">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Access your saved bag, wishlist, and order history.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#EAC0C0] bg-status-error-soft px-4 py-3 text-sm text-status-error"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              placeholder="you@example.com"
              className="input-field"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-status-error">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                {...register('password')}
                placeholder="Enter your password"
                className="input-field pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-secondary hover:bg-surface-muted hover:text-ink-primary"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-status-error">{errors.password.message}</p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-secondary">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="h-4 w-4 rounded border-line-strong accent-brand"
            />
            Keep me signed in for 7 days
          </label>

          <PrimaryButton type="submit" size="lg" loading={isSubmitting} className="w-full">
            Sign In
          </PrimaryButton>
        </form>

        <p className="mt-6 text-center text-sm text-ink-secondary">
          New to ShopEase?{' '}
          <Link to="/register" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
