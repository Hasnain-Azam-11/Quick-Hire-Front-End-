import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  Calendar,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Play,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import { useAuth } from '../../context/AuthContext';
import { REQUEST_STATUS_LABELS, usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR } from '../../constants/hiring';

// Track A: Team Member Dashboard (Salaried Staff)
// - Online / On Leave availability switch (Auto-Assign engine only dispatches Online staff)
// - Auto-assigned Pro tasks appear directly with NO Reject button (BR-3)
// - Lifecycle: assigned -> in_progress -> completed
// - Cash jobs: Mark Cash Collected (100% Due to QuickHire)
export default function TeamWorkerDashboard() {
  const { user, workerBio } = useAuth();
  const {
    requests,
    workerDues,
    categoryById,
    decorateRequest,
    toggleTeamAvailability,
    startTask,
    completeTask,
    workerConfirmCash,
    disputeCashPayment,
  } = usePlatform();

  const [tab, setTab] = useState('active'); // 'active' | 'completed'
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const myTasks = useMemo(() => {
    if (!workerBio) return [];
    return requests
      .filter((r) => r.assigned_worker_id === workerBio.id)
      .map((r) => decorateRequest(r, { viewerRole: 'worker', viewerId: workerBio.id }));
  }, [requests, workerBio, decorateRequest]);

  const activeTasks = myTasks.filter((t) => ['assigned', 'in_progress'].includes(t.status));
  const completedTasks = myTasks.filter((t) => t.status === 'completed');
  const unpaidCashDue = workerDues
    .filter((d) => d.worker_id === workerBio?.id && d.status === 'unpaid')
    .reduce((s, d) => s + Number(d.amount_due || 0), 0);

  const category = workerBio ? categoryById.get(workerBio.category_id) : null;
  const isAvailable = Boolean(workerBio?.is_available);
  const visible = tab === 'active' ? activeTasks : completedTasks;

  return (
    <div className="p-4 sm:p-8 space-y-6">
      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      {/* Hero + Availability Switch */}
      <section className="rounded-3xl bg-[#0A0A0A] text-white p-6 sm:p-8 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
            <ShieldCheck className="w-4 h-4" />
            Salaried Team Member Dashboard
          </span>
          <h1 className="text-3xl font-extrabold">Welcome, {user?.name}</h1>
          <p className="text-sm text-gray-300 max-w-xl">
            {category?.name || 'Service'} Specialist · {workerBio?.city}. Auto-assigned QuickHire Pro tasks appear directly
            below. Policy (BR-3): salaried staff cannot reject assigned tasks — switch to <strong>On Leave</strong> beforehand.
          </p>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-2xl p-5 w-full lg:w-72 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-400 font-semibold">Auto-Assign Status</div>
              <div className={`text-lg font-extrabold ${isAvailable ? 'text-emerald-400' : 'text-gray-300'}`}>
                {isAvailable ? 'Online (Active)' : 'On Leave'}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isAvailable}
              aria-label="Toggle availability"
              onClick={() => {
                toggleTeamAvailability(workerBio.id, !isAvailable);
                showToast(!isAvailable ? 'You are now Online and eligible for Pro auto-assignments.' : 'Marked On Leave — no new tasks will be auto-assigned.');
              }}
              className={`relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                isAvailable ? 'bg-[#FF6B00]' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-7 w-7 transform rounded-full bg-white shadow transition ${
                  isAvailable ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <p className="text-[11px] text-gray-400">
            {isAvailable
              ? 'Workload-balanced engine can dispatch Pro tasks in your city.'
              : 'You will not receive new auto-assigned Pro tasks while On Leave.'}
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Active Pro Tasks</div>
          <div className="text-2xl font-extrabold text-[#0A0A0A] mt-1">{activeTasks.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Monthly Salary</div>
          <div className="text-2xl font-extrabold text-indigo-700 mt-1">{formatPKR(workerBio?.monthly_salary || 0)}</div>
        </div>
        <Link to="/worker/finance" className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:border-[#FF6B00] transition-colors">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5 text-[#FF6B00]" />
            Cash Due to QuickHire (100%)
          </div>
          <div className="text-2xl font-extrabold text-[#FF6B00] mt-1">{formatPKR(unpaidCashDue)}</div>
        </Link>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Average Rating</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 flex items-center gap-1">
            <Star className="w-5 h-5 fill-current" />
            {workerBio?.average_rating ? workerBio.average_rating.toFixed(1) : 'New'}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'active', label: `Active Queue (${activeTasks.length})` },
          { id: 'completed', label: `Completed & Cash Proof (${completedTasks.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              tab === t.id ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-[#FF6B00]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Task Queue */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-sm text-gray-500">
          {tab === 'active'
            ? 'No active auto-assigned Pro tasks right now. Stay Online to receive tasks automatically.'
            : 'No completed tasks yet.'}
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((task) => (
            <div key={task.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryChip variant="orange">{task.category_name}</CategoryChip>
                    <StatusPill status={task.status}>{REQUEST_STATUS_LABELS[task.status]}</StatusPill>
                    <StatusPill status={task.payment_method}>
                      {task.payment_method === 'cash' ? 'CASH (100% DUE)' : 'ONLINE PAID TO QH'}
                    </StatusPill>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#0A0A0A]">{task.description}</h2>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A0A0A]">
                      <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                      {task.address} ({task.area}, {task.city})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {formatDate(task.scheduled_date)} · {task.scheduled_time}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Lock className="w-3 h-3" />
                      Client: {task.client_name} (Phone Masked)
                    </span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-xl font-extrabold text-[#FF6B00]">{formatPKR(task.agreed_price)}</div>
                  <div className="text-[11px] text-gray-400">Fixed Pro Fare</div>
                </div>
              </div>

              {/* Action Footer — NO Reject button per BR-3 */}
              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-gray-500 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Salaried Pro assignment (cannot reject · contact Dispatcher if urgent reassignment is needed)
                </span>

                <div className="flex flex-wrap gap-2">
                  {task.status === 'assigned' && (
                    <Button
                      variant="primary"
                      className="text-xs py-2.5 px-5 font-bold gap-1.5"
                      onClick={() => {
                        startTask(task.id);
                        showToast('Task status updated to In Progress.');
                      }}
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start Task
                    </Button>
                  )}

                  {task.status === 'in_progress' && (
                    <Button
                      variant="primary"
                      className="text-xs py-2.5 px-5 font-bold gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => {
                        completeTask(task.id);
                        showToast('Task marked Completed! Payment record generated.');
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark Completed
                    </Button>
                  )}

                  {task.status === 'completed' && task.payment?.method === 'cash' && (
                    <>
                      {task.payment.status === 'paid' ? (
                        <StatusPill status="paid">Cash Verified · 100% Due Logged</StatusPill>
                      ) : task.payment.status === 'disputed' ? (
                        <StatusPill status="disputed">Cash Disputed (Finance Reviewing)</StatusPill>
                      ) : task.payment.worker_cash_confirmed ? (
                        <StatusPill status="pending">You Marked Cash Collected · Waiting Client</StatusPill>
                      ) : (
                        <>
                          <Button
                            variant="primary"
                            className="text-xs py-2.5 px-5 font-bold gap-1.5"
                            onClick={() => {
                              workerConfirmCash(task.payment.id);
                              showToast('Cash collection recorded! 100% due logged once client confirms.');
                            }}
                          >
                            <Banknote className="w-4 h-4" />
                            Mark Cash Collected ({formatPKR(task.payment.amount)})
                          </Button>
                          <Button
                            variant="outline"
                            className="text-xs py-2 px-3 border-[#EF4444] text-[#EF4444]"
                            onClick={() => {
                              disputeCashPayment(task.payment.id, 'Team worker reported cash handover issue.');
                              showToast('Dispute flagged for Finance Admin.');
                            }}
                          >
                            Dispute
                          </Button>
                        </>
                      )}
                    </>
                  )}

                  {task.status === 'completed' && task.payment?.method === 'online' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-50 px-3 py-1.5 rounded-full">
                      <CreditCard className="w-3.5 h-3.5" />
                      Online Payment ({task.payment.status.toUpperCase()})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
