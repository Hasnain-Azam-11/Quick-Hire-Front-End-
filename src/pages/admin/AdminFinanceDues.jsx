import { useMemo, useState } from 'react';
import { Banknote, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { StatusPill } from '../../components/StatusPill';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR } from '../../constants/hiring';

// Finance Admin Panel: Worker Cash Dues Ledger (FR-10, BR-4, BR-8)
// Tracks 100% cash owed by Salaried Team Members and 15% commission dues owed by Freelancers.
export default function AdminFinanceDues() {
  const { admin } = useAdminAuth();
  const { workerDues, workerById, settleWorkerDue } = usePlatform();
  const [filter, setFilter] = useState('unpaid'); // 'unpaid' | 'settled' | 'all'
  const [toast, setToast] = useState('');

  const rows = useMemo(() => {
    return workerDues
      .map((d) => ({ ...d, worker: workerById.get(d.worker_id) || null }))
      .filter((d) => filter === 'all' || d.status === filter);
  }, [workerDues, workerById, filter]);

  const totalUnpaid = workerDues
    .filter((d) => d.status === 'unpaid')
    .reduce((s, d) => s + Number(d.amount_due || 0), 0);

  const totalSettled = workerDues
    .filter((d) => d.status === 'settled')
    .reduce((s, d) => s + Number(d.amount_due || 0), 0);

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Finance Admin · Cash Reconciliation</span>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Worker Cash Dues Ledger</h1>
        <p className="text-sm text-gray-600 mt-1">
          Verify worker cash deposits and mark dues settled with full audit trail (<strong>100% fare for Team</strong>,{' '}
          <strong>15% commission for Freelancers</strong>).
        </p>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Outstanding Unpaid Cash Dues</div>
          <div className="text-2xl font-extrabold text-[#FF6B00] mt-1">{formatPKR(totalUnpaid)}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Verified &amp; Settled Deposits</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{formatPKR(totalSettled)}</div>
        </div>
      </div>

      <div className="flex gap-2">
        {[
          { id: 'unpaid', label: 'Unpaid Dues' },
          { id: 'settled', label: 'Settled History' },
          { id: 'all', label: 'All Records' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
              filter === f.id ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-gray-200 text-gray-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">No dues in this filter.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="px-5 py-3.5 font-semibold">Worker</th>
                <th className="px-5 py-3.5 font-semibold">Due Type</th>
                <th className="px-5 py-3.5 font-semibold">Amount Owed</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Audit Trail</th>
                <th className="px-5 py-3.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-[#0A0A0A] flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-[#FF6B00]" />
                      {d.worker?.name || d.worker_id}
                    </div>
                    <div className="text-xs text-gray-400">{d.worker?.city} · {formatDate(d.created_at)}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusPill status={d.due_type}>
                      {d.due_type === 'team_100' ? 'TEAM · 100% CASH' : 'FREELANCER · 15% COMM'}
                    </StatusPill>
                  </td>
                  <td className="px-5 py-3.5 font-extrabold text-[#FF6B00]">{formatPKR(d.amount_due)}</td>
                  <td className="px-5 py-3.5">
                    <StatusPill status={d.status}>{d.status.toUpperCase()}</StatusPill>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-500">
                    {d.status === 'settled'
                      ? `Settled by ${d.settled_by} (${formatDate(d.settled_at)})`
                      : 'Awaiting cash deposit'}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {d.status === 'unpaid' ? (
                      <Button
                        variant="primary"
                        className="text-xs py-1.5 px-4 font-bold"
                        onClick={() => {
                          settleWorkerDue(d.id, admin?.username || 'finance');
                          setToast(`Marked ${formatPKR(d.amount_due)} due from ${d.worker?.name} as SETTLED.`);
                          setTimeout(() => setToast(''), 3200);
                        }}
                      >
                        Mark Deposit Settled
                      </Button>
                    ) : (
                      <span className="text-xs text-emerald-700 font-semibold">✓ Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
