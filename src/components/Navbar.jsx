import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, PlusCircle, ShieldCheck } from 'lucide-react';
import { Avatar } from './Avatar';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isWorker, workerType, verificationStatus, isAuthenticated, workerEntryPath, logout } = useAuth();

  const firstName = user?.name?.split(' ')[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const workerCtaLabel = isWorker
    ? workerType === 'team'
      ? 'Team Dashboard'
      : 'Freelancer Dashboard'
    : verificationStatus === 'pending'
    ? 'Worker Status (Pending)'
    : isAuthenticated
    ? 'Apply as Worker'
    : 'Become a Worker';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-12 py-3.5 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-[#0A0A0A] font-extrabold tracking-tight flex-shrink-0">
          <div className="w-9 h-9 bg-[#FF6B00] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-sm">
            Q
          </div>
          <span className="text-[#0A0A0A] text-2xl font-bold tracking-tight">QuickHire</span>
        </Link>

        {/* Nav Links (No direct worker browsing / no direct chat — BR-1 Contact Privacy) */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-gray-700">
          <a href="/#services" className="hover:text-[#FF6B00] transition-colors">
            Services
          </a>
          {isAuthenticated && (
            <>
              <Link to="/post-job" className="inline-flex items-center gap-1.5 hover:text-[#FF6B00] transition-colors">
                <PlusCircle className="w-4 h-4 text-[#FF6B00]" />
                New Request
              </Link>
              <Link to="/my-requests" className="inline-flex items-center gap-1.5 hover:text-[#FF6B00] transition-colors">
                <ClipboardList className="w-4 h-4" />
                My Requests
              </Link>
            </>
          )}
          <Link to={workerEntryPath} className="hover:text-[#FF6B00] font-bold text-[#FF6B00]! transition-colors">
            {workerCtaLabel}
          </Link>
          <Link to="/admin/login" className="inline-flex items-center gap-1 text-gray-500! hover:text-[#0A0A0A]! transition-colors text-xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Portal
          </Link>
        </nav>

        {/* Right CTA */}
        <div className="flex items-center gap-2 sm:gap-4">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                aria-label="My account profile"
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-gray-100 transition-colors"
              >
                <Avatar name={user?.name || 'Me'} size="sm" />
                <span className="hidden sm:inline text-sm font-semibold text-[#0A0A0A]!">{firstName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-bold text-gray-700 hover:text-[#FF6B00] transition-colors cursor-pointer whitespace-nowrap"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-bold text-gray-700! hover:text-[#FF6B00]! transition-colors hidden sm:inline-block">
                Sign In
              </Link>
              <Link to="/register">
                <button
                  type="button"
                  className="bg-[#0A0A0A] hover:bg-[#FF6B00] text-white text-xs font-bold py-2.5 px-5 rounded-full transition-all shadow-sm cursor-pointer"
                >
                  Sign Up
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
