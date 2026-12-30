import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Globe,
  LogOut,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Avatar } from '../Avatar';
import { useAuth } from '../../context/AuthContext';
import { usePlatform } from '../../context/PlatformContext';

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
    isActive ? 'bg-[#FFF0E6] text-[#FF6B00]!' : 'text-gray-600! hover:bg-gray-100 hover:text-[#0A0A0A]!'
  }`;

export default function WorkerTopNav() {
  const navigate = useNavigate();
  const { user, workerBio, workerType, logout } = useAuth();
  const { toggleTeamAvailability } = usePlatform();

  const isTeam = workerType === 'team';
  const isAvailable = Boolean(workerBio?.is_available);

  const navItems = isTeam
    ? [
        { to: '/worker/team', label: 'Team Tasks', icon: ShieldCheck },
        { to: '/worker/finance', label: 'Cash Dues & Salary', icon: Wallet },
      ]
    : [
        { to: '/worker/freelancer', label: 'Open Requests & Tasks', icon: Briefcase },
        { to: '/worker/finance', label: 'Earnings & 15% Dues', icon: Wallet },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link to={isTeam ? '/worker/team' : '/worker/freelancer'} className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-[#FF6B00] rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white text-lg font-black">Q</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-base font-extrabold leading-tight text-[#0A0A0A]">QuickHire</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B00]">
                {isTeam ? 'Pro Team (Salaried)' : 'Freelancer (Task-Based)'}
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Worker navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass}>
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* Online / On Leave Availability Switch for Salaried Team Workers */}
          {isTeam && workerBio && (
            <button
              type="button"
              role="switch"
              aria-checked={isAvailable}
              onClick={() => toggleTeamAvailability(workerBio.id, !isAvailable)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                isAvailable
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-gray-100 border-gray-200 text-gray-500'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
              {isAvailable ? 'Online' : 'On Leave'}
            </button>
          )}

          <Link
            to="/my-requests"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500! hover:text-[#FF6B00]! px-3 py-1.5 rounded-full hover:bg-gray-100"
          >
            <Globe className="w-3.5 h-3.5" />
            Client Mode
          </Link>

          <div className="flex items-center gap-2">
            <Avatar name={user?.name || 'Worker'} size="sm" verified={workerBio?.is_verified} />
            <span className="hidden sm:inline text-sm font-semibold text-[#0A0A0A]">
              {(user?.name || 'Worker').split(' ')[0]}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-full text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
