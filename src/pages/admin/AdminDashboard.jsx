import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  Briefcase,
  ChevronRight,
  ShieldCheck,
  Tags,
  UserCheck,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { StatusPill } from '../../components/StatusPill';
import { REQUEST_STATUS_LABELS, usePlatform } from '../../context/PlatformContext';
import { formatPKR, timeAgo } from '../../constants/hiring';

function StatCard({ to, icon: Icon, label, value, hint, tone }) {
  return (
    <Link
      to={to}
      className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:border-[#FF6B00] transition-all flex items-start gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${tone}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-2xl font-extrabold text-[#0A0A0A] truncate">{value}</div>
        <div className="text-xs font-semibold text-gray-500">{label}</div>
        {hint && <div className="text-[11px] text-gray-400 mt-0.5 truncate">{hint}</div>}
      </div>
    </Link>
  );
}

// Super Admin Master Dashboard
export default function AdminDashboard() {
  const { stats, requests, workers, decorateRequest } = usePlatform();

  const recentRequests = requests
    .slice(0, 5)
    .map((r) => decorateRequest(r, { viewerRole: 'admin' }));
  const pendingWorkers = workers.filter((w) => w.verification_status === 'pending');

  return (
    <div className="p-6 sm:p-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">Super Admin Panel</span>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Platform Master Overview</h1>
        <p className="text-sm text-gray-600 mt-1">
          Full visibility across QuickHire Pro (Salaried Team), Anonymous Freelancer Bidding (15% Fee), Dispatch Alerts, and Finance Ledgers.
        </p>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          to="/admin/finance/payments"
          icon={Wallet}
          label="Platform Net Revenue"
          value={formatPKR(stats.totalRevenue)}
          hint={`Gross volume: ${formatPKR(stats.grossVolume)}`}
          tone="bg-[#FFF0E6] text-[#FF6B00]"
        />
        <StatCard
          to="/admin/workers"
          icon={UserCheck}
          label="Pending Worker Approvals"
          value={stats.pendingWorkersCount}
          hint={`${stats.teamWorkersCount} Team · ${stats.freelancersCount} Freelancers`}
          tone="bg-amber-50 text-amber-600"
        />
        <StatCard
          to="/admin/dispatch/alerts"
          icon={AlertTriangle}
          label="Dispatcher Timeout Alerts"
          value={stats.timeoutAlertsCount}
          hint={`${stats.onlineTeamWorkersCount}/${stats.teamWorkersCount} Team online`}
          tone="bg-red-50 text-red-600"
        />
        <StatCard
          to="/admin/finance/dues"
          icon={Banknote}
          label="Unpaid Worker Cash Dues"
          value={formatPKR(stats.unpaidDuesTotal)}
          hint={`${stats.unpaidDuesCount} unsettled · ${stats.disputedPaymentsCount} disputed`}
          tone="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/admin/categories" className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:border-[#FF6B00] transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Tags className="w-5 h-5 text-[#FF6B00]" />
            <div>
              <div className="font-bold text-sm text-[#0A0A0A]">Categories &amp; Pro Prices</div>
              <div className="text-xs text-gray-500">{stats.activeCategoriesCount} active categories</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </Link>

        <Link to="/admin/staff" className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:border-[#FF6B00] transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserPlus className="w-5 h-5 text-sky-600" />
            <div>
              <div className="font-bold text-sm text-[#0A0A0A]">Staff Role Accounts</div>
              <div className="text-xs text-gray-500">Create Dispatcher &amp; Finance staff</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </Link>

        <Link to="/admin/finance/payouts" className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:border-[#FF6B00] transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-purple-600" />
            <div>
              <div className="font-bold text-sm text-[#0A0A0A]">Tier Request Split</div>
              <div className="text-xs text-gray-500">
                {stats.proRequestsCount} Pro · {stats.freelancerRequestsCount} Freelancer
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </Link>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-extrabold text-[#0A0A0A]">Recent Service Requests</h2>
            <Link to="/admin/dispatch/live" className="text-xs font-bold text-[#FF6B00]! hover:underline">
              Open Live Ops →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentRequests.map((req) => (
              <div key={req.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0A0A0A] truncate">{req.description}</div>
                  <div className="text-xs text-gray-500">
                    {req.category_name} · {req.city} · {timeAgo(req.created_at)}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StatusPill status={req.tier}>{req.tier.toUpperCase()}</StatusPill>
                  <StatusPill status={req.status}>{REQUEST_STATUS_LABELS[req.status]}</StatusPill>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-extrabold text-[#0A0A0A]">Pending Worker Applications</h2>
            <Link to="/admin/workers" className="text-xs font-bold text-[#FF6B00]! hover:underline">
              Review Queue →
            </Link>
          </div>
          {pendingWorkers.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">All worker applications reviewed!</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {pendingWorkers.map((w) => (
                <div key={w.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-sm text-[#0A0A0A]">{w.name}</div>
                    <div className="text-xs text-gray-500">
                      CNIC: <span className="font-mono">{w.cnic}</span> · {w.city} · {w.years_of_experience} yrs
                    </div>
                  </div>
                  <Link
                    to="/admin/workers"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B00]! bg-[#FFF0E6] px-3 py-1.5 rounded-full"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Classify
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
