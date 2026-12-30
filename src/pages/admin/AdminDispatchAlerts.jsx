import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, MapPin, ShieldCheck, UserCheck } from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import ModalDialog from '../../components/ModalDialog';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { REQUEST_STATUS_LABELS, usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR, timeAgo } from '../../constants/hiring';

// Dispatcher Panel: Timeout Alert Queue (FR-12, BR-6)
// Surfaces any request unassigned past X minutes (or waiting in Pro fallback) for manual assignment.
export default function AdminDispatchAlerts() {
  const { admin } = useAdminAuth();
  const {
    requests,
    workers,
    decorateRequest,
    getTodayTaskCount,
    dispatcherAssignWorker,
    simulateTimeoutAlert,
  } = usePlatform();

  const [assigning, setAssigning] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const decorated = useMemo(
    () => requests.map((r) => decorateRequest(r, { viewerRole: 'admin' })),
    [requests, decorateRequest]
  );

  const alerts = decorated.filter(
    (r) => r.is_timed_out || r.status === 'waiting_client_fallback'
  );
  const openNotYetTimedOut = decorated.filter(
    (r) => r.status === 'open_for_bids' && !r.is_timed_out
  );

  const eligibleWorkers = useMemo(() => {
    if (!assigning) return [];
    return workers
      .filter((w) => w.is_verified && w.worker_type)
      .sort((a, b) => {
        const aMatch = (a.category_id === assigning.category_id ? 2 : 0) + (a.city === assigning.city ? 1 : 0);
        const bMatch = (b.category_id === assigning.category_id ? 2 : 0) + (b.city === assigning.city ? 1 : 0);
        return bMatch - aMatch;
      });
  }, [assigning, workers]);

  const openAssignModal = (req) => {
    setAssigning(req);
    const first = workers.find(
      (w) => w.is_verified && w.category_id === req.category_id && w.city === req.city
    ) || workers.find((w) => w.is_verified);
    setSelectedWorkerId(first?.id || '');
  };

  const handleConfirmAssign = () => {
    if (!assigning || !selectedWorkerId) return;
    dispatcherAssignWorker(assigning.id, selectedWorkerId, admin?.username || 'dispatcher');
    showToast(`Manually assigned worker to request #${assigning.id} (override logged).`);
    setAssigning(null);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600">Dispatcher Panel · SLA Safety Net (BR-6)</span>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Unassigned Timeout Alerts</h1>
          <p className="text-sm text-gray-600 mt-1">
            Requests sitting unassigned past the X-minute threshold or waiting on Pro Team fallback require immediate Dispatcher intervention.
          </p>
        </div>

        {openNotYetTimedOut.length > 0 && (
          <Button
            variant="outline"
            className="text-xs py-2.5 px-4 font-bold gap-1.5 border-amber-400 text-amber-800 hover:bg-amber-50"
            onClick={() => {
              simulateTimeoutAlert(openNotYetTimedOut[0].id);
              showToast(`Simulated X-min timeout breach on request #${openNotYetTimedOut[0].id}!`);
            }}
          >
            <Clock className="w-4 h-4" />
            Simulate Timeout Alert (Demo)
          </Button>
        )}
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      {alerts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-2">
          <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
          <h2 className="font-bold text-lg text-[#0A0A0A]">All Clear — Zero Timeout Alerts</h2>
          <p className="text-sm text-gray-500">Every open request is within SLA or already assigned to a worker.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((req) => (
            <div key={req.id} className="bg-white rounded-2xl border-2 border-red-200 shadow-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status="timeout">
                    <span className="inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      SLA ALERT
                    </span>
                  </StatusPill>
                  <CategoryChip variant="orange">{req.category_name}</CategoryChip>
                  <StatusPill status={req.tier}>{req.tier.toUpperCase()}</StatusPill>
                  <StatusPill status={req.status}>{REQUEST_STATUS_LABELS[req.status]}</StatusPill>
                </div>
                <h2 className="text-lg font-extrabold text-[#0A0A0A]">{req.description}</h2>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                    {req.area}, {req.city}
                  </span>
                  <span>Client: <strong>{req.client_name}</strong> ({req.client_phone})</span>
                  <span>Scheduled: {formatDate(req.scheduled_date)} · {req.scheduled_time}</span>
                  <span className="text-red-600 font-semibold">Waiting {timeAgo(req.created_at)}</span>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
                <div className="text-right">
                  <div className="text-xl font-extrabold text-[#FF6B00]">
                    {formatPKR(req.agreed_price || req.offered_price || req.category_fixed_price)}
                  </div>
                  <div className="text-[11px] text-gray-400">{req.pending_offers_count} pending bids</div>
                </div>
                <Button variant="primary" className="text-xs py-2.5 px-5 font-bold gap-1.5" onClick={() => openAssignModal(req)}>
                  <UserCheck className="w-4 h-4" />
                  Manual Assign Worker
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={Boolean(assigning)}
        onClose={() => setAssigning(null)}
        title="Dispatcher Manual Assignment"
        subtitle={`Override assignment for Request #${assigning?.id || ''} (${assigning?.category_name} · ${assigning?.city})`}
      >
        <div className="space-y-4">
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {eligibleWorkers.map((w) => {
              const selected = selectedWorkerId === w.id;
              const todayTasks = getTodayTaskCount(w.id);
              const exactMatch = w.category_id === assigning?.category_id && w.city === assigning?.city;

              return (
                <label
                  key={w.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    selected ? 'border-[#FF6B00] bg-[#FFF0E6]/40' : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="assign-worker"
                      checked={selected}
                      onChange={() => setSelectedWorkerId(w.id)}
                    />
                    <div>
                      <div className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2">
                        {w.name}
                        <StatusPill status={w.worker_type}>{w.worker_type.toUpperCase()}</StatusPill>
                        {exactMatch && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            BEST MATCH
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {w.city} · {w.is_available ? 'Online' : 'On Leave'} · {todayTasks} tasks today
                      </div>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <Button variant="ghost" className="text-xs py-2 px-4" onClick={() => setAssigning(null)}>
              Cancel
            </Button>
            <Button variant="primary" className="text-xs py-2.5 px-5 font-bold" onClick={handleConfirmAssign}>
              Confirm Manual Assignment
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
