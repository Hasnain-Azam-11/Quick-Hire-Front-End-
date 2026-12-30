import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Wallet,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import VerifiedTeamBadge from '../../components/VerifiedTeamBadge';
import ModalDialog from '../../components/ModalDialog';
import { useTeam } from '../../context/TeamContext';
import { TEAM_REQUEST_STATUS_LABELS } from '../../api/teamRequests';
import { categoryLabel, formatDate, formatDuration, formatPKR, timeAgo } from '../../constants/hiring';

const inputCls =
  'w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'assigned', label: 'Assigned' },
  { id: 'no_team_available', label: 'No Team Available' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'escalated', label: 'Escalated' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function AdminRequests() {
  const {
    teamRequests,
    teamMembers,
    adminUpdateRequest,
    markWorkerNoShow,
    escalateRequestToMarketplace,
  } = useTeam();

  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  // Reassign / Task Pay Modal
  const [managing, setManaging] = useState(null);
  const [manageForm, setManageForm] = useState({
    primaryWorkerId: '',
    backupWorkerId: '',
    taskPay: '',
    status: 'assigned',
  });

  // No-Show & Penalty Modal
  const [noShowReq, setNoShowReq] = useState(null);
  const [noShowForm, setNoShowForm] = useState({
    reason: 'No-show on confirmed date without prior notice',
    penaltyAmount: '1000',
    replacementWorkerId: '',
  });

  const q = query.trim().toLowerCase();
  const visible = teamRequests.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q) ||
      r.primaryWorkerName.toLowerCase().includes(q)
    );
  });

  const activeMembers = teamMembers.filter((m) => m.status === 'active');

  const candidateLabel = (member, req) => {
    const matchesCat = (member.categories || []).some((c) => categoryLabel(c) === categoryLabel(req.category));
    const matchesCity = member.city.toLowerCase() === String(req.city || '').toLowerCase();
    const hasDate = (member.availableDates || []).includes(req.startDate);
    const tags = [
      member.city,
      member.payModel === 'salary' ? 'Salary' : 'Task',
      hasDate ? 'Free on date ✓' : 'Date not marked',
      matchesCat && matchesCity ? 'Best match' : null,
    ].filter(Boolean);
    return `${member.name} (${tags.join(' • ')})`;
  };

  const openManage = (req) => {
    setManaging(req);
    setManageForm({
      primaryWorkerId: req.primaryWorkerId || '',
      backupWorkerId: req.backupWorkerId || '',
      taskPay: req.taskPay != null ? String(req.taskPay) : '',
      status: req.status,
    });
  };

  const saveManage = (e) => {
    e.preventDefault();
    if (!managing) return;
    adminUpdateRequest(managing.id, {
      primaryWorkerId: manageForm.primaryWorkerId,
      backupWorkerId: manageForm.backupWorkerId,
      taskPay: manageForm.taskPay,
      status: manageForm.status,
    });
    setManaging(null);
  };

  const openNoShow = (req) => {
    setNoShowReq(req);
    setNoShowForm({
      reason: `No-show on ${formatDate(req.startDate)} for "${req.title}"`,
      penaltyAmount: '1000',
      replacementWorkerId: req.backupWorkerId || '',
    });
  };

  const confirmNoShow = (e) => {
    e.preventDefault();
    if (!noShowReq) return;
    markWorkerNoShow(noShowReq.id, {
      reason: noShowForm.reason,
      penaltyAmount: Number(noShowForm.penaltyAmount) || 0,
      replacementWorkerId: noShowForm.replacementWorkerId || null,
    });
    setNoShowReq(null);
  };

  const selectedManagePrimary = activeMembers.find((m) => m.id === manageForm.primaryWorkerId);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0A0A0A]">Client Requests &amp; Dispatch</h1>
        <p className="text-gray-600 mt-1">
          Inspect auto-matched Primary + Backup team workers, override assignments, set per-job task pay, handle
          no-shows with penalties, or escalate to outside workers
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <search className="relative max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="search"
            aria-label="Search client requests"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by task, client, category, city, or worker..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
          />
        </search>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => {
            const count =
              f.id === 'all' ? teamRequests.length : teamRequests.filter((r) => r.status === f.id).length;
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#FF6B00]'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Request Cards */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-sm text-gray-500">
          No client requests match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((req) => {
            const canNoShow = Boolean(req.primaryWorkerId && ['assigned', 'in_progress'].includes(req.status));
            const canEscalate = req.status === 'no_team_available';

            return (
              <div
                key={req.id}
                className={`bg-white rounded-2xl p-6 shadow-sm border space-y-4 ${
                  req.status === 'no_team_available' ? 'border-amber-300' : 'border-gray-100'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={req.status}>
                        {(TEAM_REQUEST_STATUS_LABELS[req.status] || req.status).toUpperCase()}
                      </StatusPill>
                      <CategoryChip variant="orange">{req.category}</CategoryChip>
                      {req.service && (
                        <span className="px-2.5 py-0.5 bg-[#F5F5F5] text-gray-600 rounded-full text-xs font-medium">
                          {req.service}
                        </span>
                      )}
                      {req.backupSwapped && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-50 text-sky-800 border border-sky-200 rounded-full text-[11px] font-bold">
                          <RefreshCw className="w-3 h-3" />
                          Swapped from {req.originalPrimaryWorkerName} (No-Show)
                        </span>
                      )}
                      {req.waitingInAdminQueue && req.status === 'no_team_available' && (
                        <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[11px] font-bold">
                          24h Admin Hold Queue
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl font-bold text-[#0A0A0A]">{req.title}</h2>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                      <span>
                        Client: <strong className="text-[#0A0A0A]">{req.clientName}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        {[req.area, req.city].filter(Boolean).join(', ')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {formatDate(req.startDate)} • {formatDuration(req.durationType, req.durationCount)}
                      </span>
                      <span className="text-gray-400">#{req.id} • {timeAgo(req.createdAt)}</span>
                    </div>
                  </div>

                  <div className="bg-[#FFF0E6] border border-[#FF6B00]/20 rounded-xl px-4 py-2.5 text-left lg:text-right flex-shrink-0">
                    <div className="text-[11px] font-bold uppercase text-[#C24E00]">Client Fixed Price</div>
                    <div className="text-xl font-extrabold text-[#0A0A0A]">{formatPKR(req.fixedPrice)}</div>
                    {req.primaryWorkerPayModel === 'task' && (
                      <div className="text-[11px] text-gray-600 font-semibold">
                        Task Pay: {req.taskPay != null ? formatPKR(req.taskPay) : 'Not set'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary + Backup Assignment Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="bg-[#FAFBFD] border border-gray-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                    {req.primaryWorkerName ? (
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={req.primaryWorkerAvatar} name={req.primaryWorkerName} size="sm" verified />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase text-gray-400">Primary Team Worker</div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-sm text-[#0A0A0A] truncate">{req.primaryWorkerName}</span>
                            <VerifiedTeamBadge size="sm" />
                          </div>
                          <div className="text-[11px] text-gray-500 mt-0.5">
                            {req.primaryWorkerPayModel === 'task'
                              ? `Task-Based • Payout: ${req.taskPay != null ? formatPKR(req.taskPay) : 'Set pay'}`
                              : 'Monthly Salary'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 text-xs text-amber-800">
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                        <span>
                          <strong>No primary worker assigned</strong> — assign manually or escalate to outside workers.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="bg-[#FAFBFD] border border-gray-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                    {req.backupWorkerName ? (
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={req.backupWorkerName} size="sm" verified />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase text-sky-600">Standby Backup Worker</div>
                          <div className="font-bold text-sm text-[#0A0A0A] truncate">{req.backupWorkerName}</div>
                          <div className="text-[11px] text-gray-500">Hidden from client unless swap happens</div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-500 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-gray-400" />
                        <span>No standby backup assigned</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                  <Button
                    variant="outline"
                    className="text-xs py-2 px-4 font-semibold gap-1.5"
                    onClick={() => openManage(req)}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Reassign / Task Pay
                  </Button>

                  {canNoShow && (
                    <Button
                      variant="outline"
                      className="text-xs py-2 px-4 font-semibold gap-1.5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
                      onClick={() => openNoShow(req)}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Mark No-Show &amp; Dispatch Backup
                    </Button>
                  )}

                  {canEscalate && (
                    <Button
                      variant="primary"
                      className="text-xs py-2 px-4 font-bold gap-1.5"
                      onClick={() => escalateRequestToMarketplace(req.id)}
                    >
                      <Users className="w-3.5 h-3.5" />
                      Escalate to Outside Marketplace
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reassign / Set Task Pay Modal */}
      <ModalDialog
        open={Boolean(managing)}
        onClose={() => setManaging(null)}
        title="Manage Assignment & Task Pay"
        subtitle={managing ? `${managing.title} • ${managing.city} • ${formatDate(managing.startDate)}` : ''}
        maxWidth="max-w-lg"
      >
        {managing && (
          <form onSubmit={saveManage} className="space-y-4">
            <div>
              <label htmlFor="mng-primary" className="block text-xs font-semibold text-gray-700 mb-1">
                Primary Team Worker
              </label>
              <select
                id="mng-primary"
                value={manageForm.primaryWorkerId}
                onChange={(e) => setManageForm({ ...manageForm, primaryWorkerId: e.target.value })}
                className={inputCls}
              >
                <option value="">— Unassigned —</option>
                {activeMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {candidateLabel(m, managing)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mng-backup" className="block text-xs font-semibold text-gray-700 mb-1">
                Standby Backup Worker
              </label>
              <select
                id="mng-backup"
                value={manageForm.backupWorkerId}
                onChange={(e) => setManageForm({ ...manageForm, backupWorkerId: e.target.value })}
                className={inputCls}
              >
                <option value="">— No Backup —</option>
                {activeMembers
                  .filter((m) => m.id !== manageForm.primaryWorkerId)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {candidateLabel(m, managing)}
                    </option>
                  ))}
              </select>
            </div>

            {selectedManagePrimary?.payModel === 'task' && (
              <div className="bg-[#FFF0E6] border border-[#FF6B00]/25 rounded-xl p-4 space-y-2">
                <label htmlFor="mng-taskpay" className="flex items-center gap-1.5 text-xs font-bold text-[#C24E00]">
                  <Wallet className="w-3.5 h-3.5" />
                  Per-Job Task Pay for {selectedManagePrimary.name} (PKR)
                </label>
                <input
                  id="mng-taskpay"
                  type="number"
                  min="0"
                  step="100"
                  placeholder="e.g. 2000"
                  value={manageForm.taskPay}
                  onChange={(e) => setManageForm({ ...manageForm, taskPay: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-orange-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
                />
                <p className="text-[11px] text-gray-600">
                  Client fixed price is <strong>{formatPKR(managing.fixedPrice)}</strong>. Task-based pay is set per
                  job by admin.
                </p>
              </div>
            )}

            <div>
              <label htmlFor="mng-status" className="block text-xs font-semibold text-gray-700 mb-1">
                Request Status
              </label>
              <select
                id="mng-status"
                value={manageForm.status}
                onChange={(e) => setManageForm({ ...manageForm, status: e.target.value })}
                className={inputCls}
              >
                {Object.entries(TEAM_REQUEST_STATUS_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setManaging(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" className="text-xs py-2.5 px-6 font-bold">
                Save Assignment
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Mark No-Show & Penalty Modal */}
      <ModalDialog
        open={Boolean(noShowReq)}
        onClose={() => setNoShowReq(null)}
        title="Mark No-Show & Dispatch Backup"
        subtitle={noShowReq ? `Absent worker: ${noShowReq.primaryWorkerName}` : ''}
        maxWidth="max-w-lg"
      >
        {noShowReq && (
          <form onSubmit={confirmNoShow} className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-900">
              This will record a penalty against <strong>{noShowReq.primaryWorkerName}</strong> and dispatch the
              selected backup worker immediately. The client will see the backup worker&apos;s name with the QuickHire
              Verified Team badge.
            </div>

            <div>
              <label htmlFor="ns-replacement" className="block text-xs font-semibold text-gray-700 mb-1">
                Backup / Replacement Worker to Dispatch
              </label>
              <select
                id="ns-replacement"
                value={noShowForm.replacementWorkerId}
                onChange={(e) => setNoShowForm({ ...noShowForm, replacementWorkerId: e.target.value })}
                className={inputCls}
              >
                <option value="">Auto-pick next available backup</option>
                {activeMembers
                  .filter((m) => m.id !== noShowReq.primaryWorkerId)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id === noShowReq.backupWorkerId ? `★ Standby Backup: ` : ''}
                      {candidateLabel(m, noShowReq)}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label htmlFor="ns-amount" className="block text-xs font-semibold text-gray-700 mb-1">
                Penalty Amount for {noShowReq.primaryWorkerName} (PKR)
              </label>
              <input
                id="ns-amount"
                type="number"
                min="0"
                step="100"
                required
                value={noShowForm.penaltyAmount}
                onChange={(e) => setNoShowForm({ ...noShowForm, penaltyAmount: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="ns-reason" className="block text-xs font-semibold text-gray-700 mb-1">
                Penalty Reason
              </label>
              <textarea
                id="ns-reason"
                rows={3}
                required
                value={noShowForm.reason}
                onChange={(e) => setNoShowForm({ ...noShowForm, reason: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setNoShowReq(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="outline"
                className="text-xs py-2.5 px-5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white font-bold"
              >
                Confirm Swap &amp; Record Penalty
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
