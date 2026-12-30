import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, Lock, Sparkles, User } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import AuthField from '../components/ui/AuthField';
import { Button } from '../components/Button';
import { DEMO_USERS, useAuth } from '../context/AuthContext';
import { describeApiError } from '../api/auth';

export default function SignIn() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const { login, demoLogin, isAuthenticated, isWorker, workerHomePath } = useAuth();
  const from = location.state?.from;
  const notice = location.state?.notice;

  if (isAuthenticated) {
    const target = from && from.startsWith('/') ? from : isWorker ? workerHomePath : '/my-requests';
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const next = {};
    if (!username.trim()) next.username = 'Enter your username.';
    if (!password) next.password = 'Enter your password.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      const { form } = describeApiError(err);
      setErrors({ form: err.response?.data?.detail || form || 'Incorrect username or password.' });
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Welcome back to QuickHire"
      subheading="Book salaried QuickHire Pro teams or review anonymous Freelancer bids — all under full privacy protection."
    >
      <div className="space-y-2 mb-6">
        <h1 className="text-3xl font-extrabold text-[#0A0A0A]">Sign in</h1>
        <p className="text-gray-600 text-sm">
          Per-tab sessions let you test Client, Team Worker, Freelancer &amp; Admin in separate tabs.
        </p>
      </div>

      {notice && !errors.form && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl mb-5 text-sm">
          {notice}
        </div>
      )}

      {errors.form && (
        <div role="alert" className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-xl mb-5 text-sm">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthField
          label="Username"
          icon={User}
          placeholder="e.g. ahmed_client"
          autoComplete="username"
          disabled={loading}
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setErrors({});
          }}
          error={errors.username}
        />

        <AuthField
          label="Password"
          icon={Lock}
          password
          placeholder="password123"
          autoComplete="current-password"
          disabled={loading}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors({});
          }}
          error={errors.password}
        />

        <Button
          type="submit"
          variant="primary"
          fullWidth
          aria-busy={loading}
          className="py-3.5 font-bold text-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </Button>
      </form>

      {/* 1-Click Demo Personas for Frontend-Only Walkthrough */}
      <div className="mt-6 pt-5 border-t border-gray-100 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
          Quick 1-Click Demo Login (Frontend Preview)
        </div>
        <div className="grid grid-cols-1 gap-2">
          {DEMO_USERS.filter((u) => ['ahmed_client', 'ali_team', 'bilal_free', 'sana_pending'].includes(u.username)).map(
            (demo) => (
              <button
                key={demo.username}
                type="button"
                onClick={() => demoLogin(demo.username)}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-gray-200 hover:border-[#FF6B00] hover:bg-[#FFF0E6]/40 transition-all text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0A0A0A] truncate">{demo.name}</div>
                  <div className="text-[11px] text-gray-500 truncate">{demo.subtitle}</div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-gray-100 text-[#0A0A0A] flex-shrink-0">
                  {demo.badge}
                </span>
              </button>
            )
          )}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-gray-600">
        New to QuickHire?{' '}
        <Link to="/register" state={{ from }} className="text-[#FF6B00]! hover:underline font-semibold">
          Create an account
        </Link>
      </p>

      <p className="mt-2.5 text-center">
        <Link to="/admin/login" className="text-xs text-gray-500! hover:text-[#FF6B00]! font-semibold">
          Staff / Admin Portal Login (Super Admin · Dispatcher · Finance) →
        </Link>
      </p>
    </AuthLayout>
  );
}
