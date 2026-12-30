import { useState } from 'react';
import { Briefcase, CheckCircle2, ShieldCheck, Star, XCircle } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import ModalDialog from '../../components/ModalDialog';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { usePlatform } from '../../context/PlatformContext';
import { formatPKR } from '../../constants/hiring';

// Super Admin: Approve / Reject Worker Applications & Classify as Salaried Team Member OR Freelancer (15% Fee)
export default function AdminWorkerApprovals() {
  const { admin } = useAdminAuth();
  const { workers, categoryById, approveWorker, rejectWorker } = usePlatform();

  const [tab, setTab] = useState('pending'); // 'pending' | 'approved' | 'rejected'
  const [salaryInputs, setSalaryInputs] = useState({});
  const [rejecting, setRejecting] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const pending = workers.filter((w) => w.verification_status === 'pending');
  const approved = workers.filter((w) => w.verification_status === 'approved');
  const rejected = workers.filter((w) => w.verification_status === 'rejected');
  const visible = tab === 'pending' ? pending : tab === 'approved' ? approved : rejected;

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">Super Admin · Worker Verification Gate</span>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Worker Approvals &amp; Classification</h1>
        <p className="text-sm text-gray-600 mt-1">
          Verify CNIC &amp; trade details, then classify approved workers into either <strong>QuickHire Pro Team (Salaried)</strong>{' '}
          or <strong>Independent Freelancer (15% Commission)</strong>.
        </p>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'pending', label: `Pending Review (${pending.length})` },
          { id: 'approved', label: `Approved Workers (${approved.length})` },
          { id: 'rejected', label: `Rejected (${rejected.length})` },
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

      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-sm text-gray-500">
          No workers in this tab.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {visible.map((w) => {
            const cat = categoryById.get(w.category_id);
            const salary = salaryInputs[w.id] ?? '40000';

            return (
              <div key={w.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Avatar name={w.name} size="lg" verified={w.is_verified} />
                    <div>
                      <h2 className="font-extrabold text-lg text-[#0A0A0A]">{w.name}</h2>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {cat && <CategoryChip variant="orange">{cat.name}</CategoryChip>}
                        <span className="text-xs text-gray-500">{w.area}, {w.city}</span>
                        <span className="text-xs text-gray-400">· {w.years_of_experience} yrs exp</span>
                      </div>
                    </div>
                  </div>
                  <StatusPill status={w.worker_type || w.verification_status}>
                    {w.worker_type === 'team'
                      ? 'PRO TEAM'
                      : w.worker_type === 'freelancer'
                      ? 'FREELANCER'
                      : w.verification_status.toUpperCase()}
                  </StatusPill>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#FAFBFD] border border-gray-100 rounded-xl p-3 text-xs">
                  <div>
                    <span className="text-gray-400">CNIC (Admin Only)</span>
                    <div className="font-mono font-bold text-[#0A0A0A]">{w.cnic}</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Phone (Admin Only)</span>
                    <div className="font-semibold text-[#0A0A0A]">{w.phone}</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Rating / Salary</span>
                    <div className="font-bold text-[#0A0A0A]">
                      {w.worker_type === 'team' ? (
                        formatPKR(w.monthly_salary) + '/mo'
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {w.average_rating > 0 ? w.average_rating.toFixed(1) : 'New'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {w.bio && <p className="text-xs text-gray-600">{w.bio}</p>}
                {w.rejection_reason && (
                  <p className="text-xs text-red-600 bg-red-50 rounded-xl p-3">Rejection Note: {w.rejection_reason}</p>
                )}

                {w.verification_status === 'pending' && (
                  <div className="pt-3 border-t border-gray-100 space-y-3">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                      <div className="flex-1">
                        <label className="block text-[11px] font-bold text-gray-500 mb-1">
                          Monthly Salary (if approving as Team Member)
                        </label>
                        <input
                          type="number"
                          min="15000"
                          step="1000"
                          value={salary}
                          onChange={(e) => setSalaryInputs((prev) => ({ ...prev, [w.id]: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm font-bold"
                        />
                      </div>
                      <Button
                        variant="primary"
                        className="text-xs py-2.5 px-4 font-bold gap-1.5"
                        onClick={() => {
                          approveWorker(w.id, { worker_type: 'team', monthly_salary: Number(salary) }, admin?.username);
                          showToast(`${w.name} approved as Salaried Team Member (${formatPKR(salary)}/mo)!`);
                        }}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Approve as Team
                      </Button>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-end">
                      <Button
                        variant="outline"
                        className="text-xs py-2 px-4 font-bold border-purple-500 text-purple-700 hover:bg-purple-50 gap-1.5"
                        onClick={() => {
                          approveWorker(w.id, { worker_type: 'freelancer' }, admin?.username);
                          showToast(`${w.name} approved as Freelancer (15% commission)!`);
                        }}
                      >
                        <Briefcase className="w-4 h-4" />
                        Approve as Freelancer (15% Fee)
                      </Button>

                      <Button
                        variant="outline"
                        className="text-xs py-2 px-4 font-semibold border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white gap-1"
                        onClick={() => {
                          setRejecting(w);
                          setRejectReason('');
                        }}
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={Boolean(rejecting)}
        onClose={() => setRejecting(null)}
        title={`Reject ${rejecting?.name || 'Application'}`}
        subtitle="Provide a clear reason so the worker can fix and resubmit"
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. CNIC number does not match or experience details incomplete."
            className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="text-xs py-2 px-4" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              className="text-xs py-2.5 px-5 font-bold border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
              onClick={() => {
                rejectWorker(rejecting.id, rejectReason, admin?.username);
                showToast(`Rejected ${rejecting.name}'s application.`);
                setRejecting(null);
              }}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
