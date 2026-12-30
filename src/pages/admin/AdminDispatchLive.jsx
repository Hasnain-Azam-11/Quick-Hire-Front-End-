import { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Radio, RefreshCw, Star } from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import ModalDialog from '../../components/ModalDialog';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { REQUEST_STATUS_LABELS, usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR } from '../../constants/hiring';

// Dispatcher Panel: Live Operations Board (FR-12, BR-10)
// Shows all active tasks + live worker workload & allows Manual Assign / Reassign prior to completion.
export default function AdminDispatchLive() {
  const { admin } = useAdminAuth();
  const {
    requests,
    workers,
    categoryById,
    decorateRequest,
    getTodayTaskCount,
    dispatcherAssignWorker,
  } = usePlatform();

  const [cityFilter, setCityFilter] = useState('All');
  const [reassigning, setReassigning] = useState(null);
  const [workerChoice, setWorkerChoice] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const liveRequests = useMemo(() => {
    return requests
      .map((r) => decorateRequest(r, { viewerRole: 'admin' }))
      .filter((r) => cityFilter === 'All' || r.city === cityFilter);
  }, [requests, decorateRequest, cityFilter]);

  const verifiedWorkers = useMemo(() => {
    return workers
      .filter((w) => w.is_verified && w.worker_type && (cityFilter === 'All' || w.city === cityFilter))
      .map((w) => ({
        ...w,
        categoryName: categoryById.get(w.category_id)?.name || '—',
        todayCount: getTodayTaskCount(w.id),
      }));
  }, [workers, categoryById, getTodayTaskCount, cityFilter]);

  const openModal = (req) => {
    setReassigning(req);
    setWorkerChoice(req.assigned_worker_id || verifiedWorkers[0]?.id || '');
  };

  const handleSave = () => {
    if (!reassigning || !workerChoice) return;
    dispatcherAssignWorker(reassigning.id, workerChoice, admin?.username || 'dispatcher');
    showToast(`Dispatcher override saved for request #${reassigning.id}.`);
    setReassigning(null);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" />
            Dispatcher Panel · Live Operations
          </span>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Live Operations Board</h1>
          <p className="text-sm text-gray-600 mt-1">
            Monitor active requests &amp; worker daily workload. Manually assign or reassign any task before completion.
          </p>
        </div>

        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold"
        >
          <option value="All">All Cities</option>
          <option value="Lahore">Lahore</option>
          <option value="Karachi">Karachi</option>
          <option value="Islamabad">Islamabad</option>
        </select>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Active Requests Table */}
        <section className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-extrabold text-[#0A0A0A]">All Platform Tasks ({liveRequests.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="px-4 py-3 font-semibold">Request</th>
                  <th className="px-4 py-3 font-semibold">Tier / Status</th>
                  <th className="px-4 py-3 font-semibold">Assigned Worker</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {liveRequests.map((req) => (
                  <tr key={req.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0A0A0A] max-w-xs truncate">{req.description}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                        <CategoryChip variant="orange">{req.category_name}</CategoryChip>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {req.city}
                        </span>
                        <span>{formatDate(req.scheduled_date)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 space-y-1">
                      <div><StatusPill status={req.tier}>{req.tier.toUpperCase()}</StatusPill></div>
                      <div><StatusPill status={req.status}>{REQUEST_STATUS_LABELS[req.status]}</StatusPill></div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {req.assigned_worker ? (
                        <div>
                          <div className="font-bold text-[#0A0A0A]">{req.assigned_worker.name}</div>
                          <div className="text-gray-400">
                            {req.assigned_worker.worker_type.toUpperCase()}
                            {req.assigned_by_id ? ` · Override by ${req.assigned_by_id}` : ''}
                          </div>
                        </div>
                      ) : (
                        <span className="text-amber-700 font-semibold">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {!['completed', 'cancelled'].includes(req.status) ? (
                        <Button variant="outline" className="text-xs py-1.5 px-3 gap-1" onClick={() => openModal(req)}>
                          <RefreshCw className="w-3.5 h-3.5" />
                          {req.assigned_worker ? 'Reassign' : 'Assign'}
                        </Button>
                      ) : (
                        <span className="text-xs text-gray-400">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Live Worker Availability & Daily Load */}
        <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-extrabold text-[#0A0A0A]">Live Worker Availability ({verifiedWorkers.length})</h2>
          </div>
          <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
            {verifiedWorkers.map((w) => (
              <div key={w.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0A0A0A] flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${w.is_available ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                    <span className="truncate">{w.name}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {w.categoryName} · {w.city} ·{' '}
                    <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                      <Star className="w-3 h-3 fill-current" /> {w.average_rating || 'New'}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <StatusPill status={w.worker_type}>{w.worker_type.toUpperCase()}</StatusPill>
                  <div className="text-[11px] text-gray-400 mt-1">{w.todayCount} tasks today</div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <ModalDialog
        open={Boolean(reassigning)}
        onClose={() => setReassigning(null)}
        title="Manual Assign / Reassign Worker"
        subtitle={`Dispatcher Override · Request #${reassigning?.id || ''} (${formatPKR(reassigning?.agreed_price || reassigning?.offered_price || reassigning?.category_fixed_price || 0)})`}
      >
        <div className="space-y-4">
          <select
            value={workerChoice}
            onChange={(e) => setWorkerChoice(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm font-semibold"
          >
            {workers
              .filter((w) => w.is_verified && w.worker_type)
              .map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} — {w.worker_type.toUpperCase()} · {w.city} ({w.is_available ? 'Online' : 'On Leave'}, {getTodayTaskCount(w.id)} today)
                </option>
              ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="text-xs py-2 px-4" onClick={() => setReassigning(null)}>
              Cancel
            </Button>
            <Button variant="primary" className="text-xs py-2.5 px-5 font-bold" onClick={handleSave}>
              Save Override
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
