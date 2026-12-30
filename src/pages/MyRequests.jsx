import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  Calendar,
  ChevronRight,
  ClipboardList,
  CreditCard,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react';
import PageShell from '../components/PageShell';
import { Button } from '../components/Button';
import { CategoryChip } from '../components/CategoryChip';
import { StatusPill } from '../components/StatusPill';
import { useAuth } from '../context/AuthContext';
import { REQUEST_STATUS_LABELS, usePlatform } from '../context/PlatformContext';
import { formatDate, formatPKR, timeAgo } from '../constants/hiring';

const FILTERS = [
  { id: 'all', label: 'All Requests' },
  { id: 'action', label: 'Action Needed' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

export default function MyRequests() {
  const { user } = useAuth();
  const { requests, decorateRequest } = usePlatform();
  const [filter, setFilter] = useState('all');

  const myRequests = useMemo(() => {
    const clientId = user?.id || user?.username;
    return requests
      .filter((r) => r.client_id === clientId)
      .map((r) => decorateRequest(r, { viewerRole: 'client', viewerId: clientId }));
  }, [requests, user, decorateRequest]);

  const needsAction = (r) => {
    if (r.status === 'waiting_client_fallback') return true;
    if (r.status === 'open_for_bids' && r.pending_offers_count > 0) return true;
    if (r.status === 'completed' && r.payment && r.payment.status !== 'paid') return true;
    if (r.status === 'completed' && r.payment?.status === 'paid' && !r.review) return true;
    return false;
  };

  const filtered = useMemo(() => {
    if (filter === 'action') return myRequests.filter(needsAction);
    if (filter === 'active') {
      return myRequests.filter((r) => ['open_for_bids', 'waiting_client_fallback', 'assigned', 'in_progress'].includes(r.status));
    }
    if (filter === 'completed') {
      return myRequests.filter((r) => ['completed', 'cancelled'].includes(r.status));
    }
    return myRequests;
  }, [myRequests, filter]);

  const actionCount = myRequests.filter(needsAction).length;

  return (
    <PageShell>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">Client Dashboard</span>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A]">My Service Requests</h1>
          <p className="text-sm text-gray-600 mt-1">
            Track QuickHire Pro auto-assignments, compare anonymous Freelancer bids, confirm cash payments, and rate completed tasks.
          </p>
        </div>
        <Link to="/post-job">
          <Button variant="primary" className="gap-2 text-sm py-3 px-6 font-bold">
            <Plus className="w-4 h-4" />
            New Service Request
          </Button>
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-[#0A0A0A] text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-[#FF6B00]'
              }`}
            >
              {f.label}
              {f.id === 'action' && actionCount > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#FF6B00] text-white text-[11px] flex items-center justify-center">
                  {actionCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#F5F5F5] text-gray-400 flex items-center justify-center mx-auto">
            <ClipboardList className="w-7 h-7" />
          </div>
          <h2 className="font-bold text-lg text-[#0A0A0A]">No service requests here</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Submit a unified service request to book our salaried Pro team or receive anonymous freelancer offers.
          </p>
          <Link to="/post-job">
            <Button variant="primary" className="text-xs py-2.5 px-6 font-bold mt-2">
              Create Your First Request
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const amount = req.agreed_price ?? req.offered_price ?? req.category_fixed_price;
            const actionHint =
              req.status === 'waiting_client_fallback'
                ? 'All Team busy — choose Freelancer bidding or wait'
                : req.status === 'open_for_bids' && req.pending_offers_count > 0
                ? `${req.pending_offers_count} anonymous ${req.pending_offers_count === 1 ? 'bid' : 'bids'} waiting for your review`
                : req.status === 'completed' && req.payment?.method === 'cash' && req.payment.status === 'pending'
                ? req.payment.worker_cash_confirmed
                  ? 'Worker marked Cash Collected — click to confirm cash paid'
                  : 'Awaiting worker cash collection confirmation'
                : req.status === 'completed' && req.payment?.method === 'online' && req.payment.status === 'pending'
                ? 'Task completed — click to finalize online payment'
                : req.status === 'completed' && req.payment?.status === 'paid' && !req.review
                ? 'Paid — leave a 1–5 star review for your worker'
                : null;

            return (
              <Link
                key={req.id}
                to={`/requests/${req.id}`}
                className="block bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-[#FF6B00] hover:shadow-md transition-all p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryChip variant="orange">{req.category_name}</CategoryChip>
                      <StatusPill status={req.tier}>
                        {req.tier === 'pro' ? 'PRO TEAM' : 'FREELANCER BID'}
                      </StatusPill>
                      <StatusPill status={req.status}>
                        {REQUEST_STATUS_LABELS[req.status] || req.status}
                      </StatusPill>
                      {req.payment && (
                        <StatusPill status={req.payment.status}>
                          {req.payment.method.toUpperCase()} · {req.payment.status.toUpperCase()}
                        </StatusPill>
                      )}
                    </div>
                    <h2 className="font-bold text-lg text-[#0A0A0A] line-clamp-1">{req.description}</h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        {req.area}, {req.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {formatDate(req.scheduled_date)} · {req.scheduled_time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {req.payment_method === 'online' ? (
                          <CreditCard className="w-3.5 h-3.5 text-sky-500" />
                        ) : (
                          <Banknote className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        {req.payment_method === 'online' ? 'Online' : 'Cash'}
                      </span>
                      <span>Created {timeAgo(req.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-xl font-extrabold text-[#FF6B00]">{formatPKR(amount)}</div>
                      <div className="text-[11px] text-gray-400">
                        {req.agreed_price ? 'Agreed Fare' : 'Offered Fare'}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0A0A0A]">
                      Open Details
                      <ChevronRight className="w-4 h-4 text-[#FF6B00]" />
                    </span>
                  </div>
                </div>

                {req.assigned_worker && (
                  <div className="flex items-center justify-between text-xs bg-[#FAFBFD] border border-gray-100 rounded-xl px-4 py-2.5">
                    <span className="flex items-center gap-2 font-semibold text-[#0A0A0A]">
                      {req.assigned_worker.worker_type === 'team' ? (
                        <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                      ) : (
                        <Tag className="w-4 h-4 text-purple-600" />
                      )}
                      Assigned: {req.assigned_worker.name}
                      <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {req.assigned_worker.average_rating || 'New'}
                      </span>
                    </span>
                    <span className="text-[11px] text-gray-400">Contact masked (BR-1)</span>
                  </div>
                )}

                {actionHint && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#C24E00] bg-[#FFF0E6] border border-[#FF6B00]/25 rounded-xl px-4 py-2.5">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{actionHint}</span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
