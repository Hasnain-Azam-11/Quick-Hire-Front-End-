import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Radio,
  ShieldCheck,
  Tags,
  UserCheck,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { ADMIN_ROLE_LABELS, usePlatform } from '../../context/PlatformContext';

// Strictly Role-Scoped Navigation (BR-10: Admin Role Separation)
export default function AdminSidebar() {
  const navigate = useNavigate();
  const { admin, adminRole, homePath, logout } = useAdminAuth();
  const { stats } = usePlatform();

  const sections = [];

  if (adminRole === 'super_admin') {
    sections.push({
      heading: 'Super Admin',
      items: [
        { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Overview & Analytics' },
        { to: '/admin/workers', icon: UserCheck, label: 'Worker Approvals', badge: stats.pendingWorkersCount },
        { to: '/admin/categories', icon: Tags, label: 'Categories & Pro Prices' },
        { to: '/admin/staff', icon: UserPlus, label: 'Staff Accounts' },
      ],
    });
    sections.push({
      heading: 'Dispatch Override',
      items: [
        { to: '/admin/dispatch/alerts', icon: AlertTriangle, label: 'Timeout Alerts', badge: stats.timeoutAlertsCount },
        { to: '/admin/dispatch/live', icon: Radio, label: 'Live Operations Board' },
      ],
    });
    sections.push({
      heading: 'Finance Override',
      items: [
        { to: '/admin/finance/payments', icon: CreditCard, label: 'Payments & Disputes', badge: stats.disputedPaymentsCount },
        { to: '/admin/finance/dues', icon: Banknote, label: 'Worker Cash Dues', badge: stats.unpaidDuesCount },
        { to: '/admin/finance/payouts', icon: Wallet, label: 'Salaries & Payouts', badge: stats.pendingPayoutsCount },
      ],
    });
  } else if (adminRole === 'dispatcher') {
    sections.push({
      heading: 'Dispatcher Panel',
      items: [
        { to: '/admin/dispatch/alerts', icon: AlertTriangle, label: 'Timeout Alerts', badge: stats.timeoutAlertsCount },
        { to: '/admin/dispatch/live', icon: Radio, label: 'Live Operations Board' },
      ],
    });
  } else if (adminRole === 'finance') {
    sections.push({
      heading: 'Finance Panel',
      items: [
        { to: '/admin/finance/payments', icon: CreditCard, label: 'Payments & Disputes', badge: stats.disputedPaymentsCount },
        { to: '/admin/finance/dues', icon: Banknote, label: 'Worker Cash Dues', badge: stats.unpaidDuesCount },
        { to: '/admin/finance/payouts', icon: Wallet, label: 'Salaries & Payouts', badge: stats.pendingPayoutsCount },
      ],
    });
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="w-64 bg-[#0A0A0A] text-white min-h-screen flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-white/10">
        <Link to={homePath} className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#FF6B00] rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <span className="text-white text-lg font-black">Q</span>
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">QuickHire</div>
            <div className="text-[11px] text-[#FF6B00] font-bold leading-tight">
              {ADMIN_ROLE_LABELS[adminRole] || 'Admin Panel'}
            </div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-5 overflow-y-auto" aria-label="Admin navigation">
        {sections.map((section) => (
          <div key={section.heading} className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">
              {section.heading}
            </div>
            {section.items.map(({ to, icon: Icon, label, badge }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                    isActive
                      ? 'bg-[#FF6B00] text-white font-semibold shadow-md shadow-[#FF6B00]/20'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1 truncate">{label}</span>
                {badge > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-white text-[#0A0A0A] text-[11px] font-bold flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="px-2 space-y-0.5">
          <div className="text-xs font-bold text-white truncate">{admin?.name}</div>
          <div className="text-[11px] text-gray-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#FF6B00]" />
            Group: {ADMIN_ROLE_LABELS[adminRole]}
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
