import { useState } from 'react';
import { Calendar, CheckCircle2, FileText, MapPin, ShieldCheck, Wallet, XCircle } from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import ModalDialog from '../../components/ModalDialog';
import { useTeam } from '../../context/TeamContext';
import { formatDate, formatPKR, timeAgo } from '../../constants/hiring';

const inputCls =
  'w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]';

export default function AdminTeamApplications() {
  const { teamApplications, approveTeamApplication, rejectTeamApplication } = useTeam();
  const [tab, setTab] = useState('pending');

  const [approving, setApproving] = useState(null);
  const [approveForm, setApproveForm] = useState({ payModel: 'salary', monthlySalary: '40000', adminNote: '' });

  const [rejecting, setRejecting] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  const pending = teamApplications.filter((a) => a.status === 'pending');
  const approved = teamApplications.filter((a) => a.status === 'approved');
  const rejected = teamApplications.filter((a) => a.status === 'rejected');

  const visible = tab === 'pending' ? pending : tab === 'approved' ? approved : rejected;

  const openApprove = (app) => {
    setApproving(app);
    setApproveForm({
      payModel: app.payModel || 'salary',
      monthlySalary: String(app.expectedSalary || 40000),
      adminNote: '',
    });
  };

  const confirmApprove = (e) => {
    e.preventDefault();
    if (!approving) return;
    approveTeamApplication(approving.id, {
      payModel: approveForm.payModel,
      monthlySalary: approveForm.payModel === 'salary' ? Number(approveForm.monthlySalary) || 0 : null,
      adminNote: approveForm.adminNote,
    });
    setApproving(null);
  };

  const confirmReject = (e) => {
    e.preventDefault();
    if (!rejecting) return;
    rejectTeamApplication(rejecting.id, rejectNote);
    setRejecting(null);
    setRejectNote('');
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0A0A0A]">Team Join Applications</h1>
        <p className="text-gray-600 mt-1">
          Review workers applying to join the QuickHire Verified Team, confirm their pay model, or decline so they can
          work independently
        </p>
      </div>

      <div className="flex flex-wrap bg-gray-200 p-1 rounded-xl w-fit gap-1">
        {[
          { id: 'pending', label: `Pending (${pending.length})` },
          { id: 'approved', label: `Approved (${approved.length})` },
          { id: 'rejected', label: `Rejected (${rejected.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              tab === t.id ? 'bg-white text-[#0A0A0A] shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-2">
          <ShieldCheck className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-sm text-gray-500">No {tab} applications right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visible.map((app) => (
            <div key={app.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={app.name} size="md" verified={app.status === 'approved'} />
                  <div>
                    <h2 className="font-bold text-lg text-[#0A0A0A]">{app.name}</h2>
                    <div className="text-xs text-gray-500 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {app.city}
                      </span>
                      <span>• {app.experience} yrs exp</span>
                      {app.age && <span>• Age {app.age}</span>}
                    </div>
                  </div>
                </div>
                <StatusPill status={app.status}>{app.status.toUpperCase()}</StatusPill>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {app.categories.map((cat) => (
                  <CategoryChip key={cat} variant="orange">
                    {cat}
                  </CategoryChip>
                ))}
                <StatusPill status={app.payModel}>
                  {app.payModel === 'salary' ? 'PREFERS SALARY' : 'PREFERS TASK-BASED'}
                </StatusPill>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAFBFD] border border-gray-100 rounded-xl p-3.5 text-xs">
                <div className="flex items-center gap-2 text-gray-600">
                  <Wallet className="w-4 h-4 text-[#FF6B00] flex-shrink-0" />
                  <span>
                    {app.payModel === 'salary'
                      ? app.expectedSalary
                        ? `Expected: ${formatPKR(app.expectedSalary)}/mo`
                        : 'Monthly salary (admin sets)'
                      : 'Task-based (per job)'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{app.availableDates.length} available dates declared</span>
                </div>
                {app.cnic && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span>CNIC: {app.cnic}</span>
                  </div>
                )}
                <div className="text-gray-400">Applied {timeAgo(app.createdAt)}</div>
              </div>

              {app.bio && <p className="text-xs text-gray-600 leading-relaxed">{app.bio}</p>}

              {app.adminNote && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-700">
                  <strong>Admin note:</strong> {app.adminNote}
                </div>
              )}

              {app.status === 'pending' && (
                <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                  <Button
                    variant="outline"
                    className="text-xs py-2 px-4 gap-1.5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
                    onClick={() => {
                      setRejecting(app);
                      setRejectNote('');
                    }}
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                  <Button variant="primary" className="text-xs py-2 px-5 gap-1.5 font-bold" onClick={() => openApprove(app)}>
                    <CheckCircle2 className="w-4 h-4" />
                    Approve to Team
                  </Button>
                </div>
              )}

              {app.reviewedAt && (
                <div className="text-[11px] text-gray-400 text-right">
                  Reviewed on {formatDate(app.reviewedAt)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Approve Modal */}
      <ModalDialog
        open={Boolean(approving)}
        onClose={() => setApproving(null)}
        title={`Approve ${approving?.name || ''} to QuickHire Team`}
        subtitle="Confirm the worker's pay model and monthly salary (if applicable)."
        maxWidth="max-w-md"
      >
        <form onSubmit={confirmApprove} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-gray-700">Approved Pay Model</legend>
            <div className="grid grid-cols-2 gap-3">
              <label
                htmlFor="appr-salary"
                className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer text-xs font-semibold ${
                  approveForm.payModel === 'salary'
                    ? 'border-[#FF6B00] bg-[#FFF0E6]/60 text-[#0A0A0A]'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                <input
                  id="appr-salary"
                  type="radio"
                  name="apprPayModel"
                  checked={approveForm.payModel === 'salary'}
                  onChange={() => setApproveForm({ ...approveForm, payModel: 'salary' })}
                  className="accent-[#FF6B00]"
                />
                Monthly Salary
              </label>

              <label
                htmlFor="appr-task"
                className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer text-xs font-semibold ${
                  approveForm.payModel === 'task'
                    ? 'border-[#FF6B00] bg-[#FFF0E6]/60 text-[#0A0A0A]'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                <input
                  id="appr-task"
                  type="radio"
                  name="apprPayModel"
                  checked={approveForm.payModel === 'task'}
                  onChange={() => setApproveForm({ ...approveForm, payModel: 'task' })}
                  className="accent-[#FF6B00]"
                />
                Task-Based
              </label>
            </div>
          </fieldset>

          {approveForm.payModel === 'salary' && (
            <div>
              <label htmlFor="appr-base-salary" className="block text-xs font-semibold text-gray-700 mb-1">
                Base Monthly Salary (PKR)
              </label>
              <input
                id="appr-base-salary"
                type="number"
                min="0"
                step="1000"
                required
                value={approveForm.monthlySalary}
                onChange={(e) => setApproveForm({ ...approveForm, monthlySalary: e.target.value })}
                className={inputCls}
              />
            </div>
          )}

          <div>
            <label htmlFor="appr-note" className="block text-xs font-semibold text-gray-700 mb-1">
              Welcome Note (optional)
            </label>
            <textarea
              id="appr-note"
              rows={2}
              value={approveForm.adminNote}
              onChange={(e) => setApproveForm({ ...approveForm, adminNote: e.target.value })}
              placeholder="e.g. Welcome to the Lahore Cleaning team!"
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setApproving(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="text-xs py-2.5 px-6 font-bold">
              Confirm &amp; Activate
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Reject Modal */}
      <ModalDialog
        open={Boolean(rejecting)}
        onClose={() => setRejecting(null)}
        title={`Reject ${rejecting?.name || ''}`}
        subtitle="They will still be invited to work independently on the QuickHire marketplace."
        maxWidth="max-w-md"
      >
        <form onSubmit={confirmReject} className="space-y-4">
          <div>
            <label htmlFor="rej-note" className="block text-xs font-semibold text-gray-700 mb-1">
              Reason / Note for Applicant
            </label>
            <textarea
              id="rej-note"
              rows={4}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g. Our Karachi team is currently full — you can switch to independent worker mode and bid on outside jobs."
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="outline"
              className="text-xs py-2 px-5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white font-bold"
            >
              Reject Application
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
