import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminHomeForRole, useAdminAuth } from '../context/AdminAuthContext';
import { usePlatform } from '../context/PlatformContext';

// Floating demo switcher pill so Hasnain can test all 6 roles (Client, Team Worker,
// Freelancer, Super Admin, Dispatcher, Finance Admin) across tabs without a backend.
export default function DemoRoleBar() {
  const navigate = useNavigate();
  const { user, demoLogin, logout: logoutUser } = useAuth();
  const { admin, demoAdminLogin, logout: logoutAdmin } = useAdminAuth();
  const { resetDemoData } = usePlatform();
  const [open, setOpen] = useState(false);

  const switchToUser = async (username, dest) => {
    logoutAdmin();
    demoLogin(username);
    setOpen(false);
    navigate(dest);
  };

  const switchToAdmin = async (role) => {
    await logoutUser();
    demoAdminLogin(role);
    setOpen(false);
    navigate(adminHomeForRole(role));
  };

  const activeLabel = admin
    ? `Admin: ${admin.role.replace('_', ' ')}`
    : user
    ? `${user.name} (${user.workerType === 'team' ? 'Team' : user.workerType === 'freelancer' ? 'Freelancer' : user.verificationStatus === 'pending' ? 'Pending' : 'Client'})`
    : 'Guest (Demo Mode)';

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-80 bg-[#0A0A0A] text-white rounded-2xl shadow-2xl border border-white/15 p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div>
              <div className="font-bold text-sm flex items-center gap-1.5 text-[#FF6B00]">
                <Sparkles className="w-4 h-4" />
                QuickHire v2.0 Demo Mode
              </div>
              <div className="text-[11px] text-gray-400">
                Per-tab session · Cross-tab live sync enabled
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setOpen(false);
              }}
              title="Reset all demo data"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Customer &amp; Workers
            </div>
            <button
              type="button"
              onClick={() => switchToUser('ahmed_client', '/my-requests')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 transition-colors cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 font-semibold">
                <User className="w-3.5 h-3.5 text-sky-400" />
                Ahmed Khan
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold">
                CLIENT
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchToUser('ali_team', '/worker/team')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 transition-colors cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                Ali Raza (Handyman)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF6B00]/20 text-[#FF8C3A] font-bold">
                TEAM PRO
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchToUser('bilal_free', '/worker/freelancer')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 transition-colors cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 font-semibold">
                <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                Bilal Ahmed (4.9★)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold">
                FREELANCER
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchToUser('sana_pending', '/become-worker')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 transition-colors cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 font-semibold">
                <User className="w-3.5 h-3.5 text-amber-400" />
                Sana Malik
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                PENDING
              </span>
            </button>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/10">
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Admin Portal (3 Django Groups)
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => switchToAdmin('super_admin')}
                className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/5 hover:bg-[#FF6B00] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] font-bold">Super Admin</span>
              </button>
              <button
                type="button"
                onClick={() => switchToAdmin('dispatcher')}
                className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/5 hover:bg-sky-600 transition-colors cursor-pointer"
              >
                <Truck className="w-4 h-4" />
                <span className="text-[10px] font-bold">Dispatcher</span>
              </button>
              <button
                type="button"
                onClick={() => switchToAdmin('finance')}
                className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/5 hover:bg-emerald-600 transition-colors cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                <span className="text-[10px] font-bold">Finance</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl border border-white/15 hover:border-[#FF6B00] transition-all cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
        <span className="max-w-[180px] truncate">{activeLabel}</span>
        {open ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronUp className="w-4 h-4 text-gray-400" />}
      </button>
    </div>
  );
}
