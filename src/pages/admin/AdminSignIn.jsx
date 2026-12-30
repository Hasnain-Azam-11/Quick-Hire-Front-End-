import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Sparkles, Truck, User, Wallet } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import AuthField from '../../components/ui/AuthField';
import { Button } from '../../components/Button';
import { adminHomeForRole, useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminSignIn() {
  const navigate = useNavigate();
  const { isAdminAuthenticated, homePath, login, demoAdminLogin } = useAdminAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isAdminAuthenticated) {
    return <Navigate to={homePath} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const session = login(username, password);
    if (session) {
      navigate(adminHomeForRole(session.role), { replace: true });
    } else {
      setError('Invalid or inactive staff credentials.');
    }
  };

  const quickLogin = (role) => {
    const session = demoAdminLogin(role);
    if (session) navigate(adminHomeForRole(session.role), { replace: true });
  };

  return (
    <AuthLayout
      heading="QuickHire Admin Portal"
      subheading="Role-scoped administration enforced via Django Groups: Super Admin, Dispatcher, and Finance Admin."
    >
      <div className="space-y-2 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-[#0A0A0A] text-white flex items-center justify-center mb-2">
          <ShieldCheck size={22} />
        </div>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A]">Admin Login</h1>
        <p className="text-sm text-gray-600">
          Sign in with your staff account. Your navigation and permissions strictly match your Admin Group (BR-10).
        </p>
      </div>

      {error && (
        <div role="alert" className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-xl mb-5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthField
          label="Staff Username"
          icon={User}
          placeholder="superadmin / dispatcher / finance"
          autoComplete="username"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setError('');
          }}
        />
        <AuthField
          label="Password"
          icon={Lock}
          password
          placeholder="admin123"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
        />
        <Button type="submit" variant="primary" fullWidth className="py-3.5 font-bold text-sm">
          Sign In to Admin Portal
        </Button>
      </form>

      {/* 3 Role-Based 1-Click Logins */}
      <div className="mt-6 pt-5 border-t border-gray-100 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
          1-Click Role Login (Demo)
        </div>

        <button
          type="button"
          onClick={() => quickLogin('super_admin')}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-gray-200 hover:border-[#FF6B00] hover:bg-[#FFF0E6]/40 transition-all text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0A0A0A]">Super Admin</div>
              <div className="text-[11px] text-gray-500">Approve workers, Pro prices, Staff &amp; Master override</div>
            </div>
          </div>
          <span className="font-mono text-[10px] text-gray-400">superadmin</span>
        </button>

        <button
          type="button"
          onClick={() => quickLogin('dispatcher')}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-gray-200 hover:border-sky-500 hover:bg-sky-50/40 transition-all text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0A0A0A]">Dispatcher</div>
              <div className="text-[11px] text-gray-500">Timeout alerts, Live Ops board &amp; Manual reassign</div>
            </div>
          </div>
          <span className="font-mono text-[10px] text-gray-400">dispatcher</span>
        </button>

        <button
          type="button"
          onClick={() => quickLogin('finance')}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0A0A0A]">Finance Admin</div>
              <div className="text-[11px] text-gray-500">Payments audit, Cash dues settlement &amp; Salaries</div>
            </div>
          </div>
          <span className="font-mono text-[10px] text-gray-400">finance</span>
        </button>
      </div>

      <p className="mt-6 text-center text-xs">
        <Link to="/login" className="text-gray-500! hover:text-[#FF6B00]! font-semibold">
          ← Back to Client &amp; Worker Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
