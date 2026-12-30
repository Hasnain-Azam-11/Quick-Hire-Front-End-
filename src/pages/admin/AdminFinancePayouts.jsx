import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Plus, Wallet } from 'lucide-react';
import { Button } from '../../components/Button';
import { StatusPill } from '../../components/StatusPill';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR } from '../../constants/hiring';

// Finance Admin Panel: Outgoing Team Monthly Salaries & Freelancer 85% Online Payouts
export default function AdminFinancePayouts() {
  const { admin } = useAdminAuth();
  const { payouts, workerById, generateMonthlySalaries, markPayoutPaid } = usePlatform();

  const [periodMonth, setPeriodMonth] = useState('2026-12');
  const [filter, setFilter] = useState('all'); // 'all' | 'monthly_salary' | 'freelancer_payout'
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const rows = useMemo(() => {
    return payouts
      .map((p) => ({ ...p, worker: workerById.get(p.worker_id) || null }))
      .filter((p) => filter === 'all' || p.payout_type === filter);
  }, [payouts, workerById, filter]);

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Finance Admin · Outgoing Disbursements</span>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Team Salaries &amp; Freelancer Payouts</h1>
          <p className="text-sm text-gray-600 mt-1">
            Generate monthly payroll rows for salaried QuickHire Team staff and disburse 85% online earnings to verified Freelancers.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl p-2">
          <Calendar className="w-4 h-4 text-gray-400 ml-2" />
          <input
            type="month"
            value={periodMonth}
            onChange={(e) => setPeriodMonth(e.target.value)}
            className="text-sm font-semibold px-2 py-1 focus:outline-none"
          />
          <Button
            variant="primary"
            className="text-xs py-2 px-4 font-bold gap-1.5"
            onClick={() => {
              generateMonthlySalaries(periodMonth);
              showToast(`Generated pending monthly salaries for ${periodMonth}!`);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Generate Team Salaries
          </Button>
        </div>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Payouts' },
          { id: 'monthly_salary', label: 'Team Monthly Salaries' },
          { id: 'freelancer_payout', label: 'Freelancer 85% Payouts' },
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
          <div className="p-10 text-center text-sm text-gray-500">No payout rows found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="px-5 py-3.5 font-semibold">Worker</th>
                <th className="px-5 py-3.5 font-semibold">Payout Type</th>
                <th className="px-5 py-3.5 font-semibold">Period / Date</th>
                <th className="px-5 py-3.5 font-semibold">Amount</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-[#0A0A0A] flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-indigo-600" />
                      {p.worker?.name || p.worker_id}
                    </div>
                    <div className="text-xs text-gray-400">{p.worker?.city}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusPill status={p.payout_type}>
                      {p.payout_type === 'monthly_salary' ? 'MONTHLY SALARY' : '85% ONLINE PAYOUT'}
                    </StatusPill>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-600">
                    {p.period_month || formatDate(p.created_at)}
                  </td>
                  <td className="px-5 py-3.5 font-extrabold text-emerald-700">{formatPKR(p.amount)}</td>
                  <td className="px-5 py-3.5">
                    <StatusPill status={p.status}>{p.status.toUpperCase()}</StatusPill>
                    {p.processed_by && (
                      <div className="text-[11px] text-gray-400 mt-0.5">by {p.processed_by}</div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {p.status === 'pending' ? (
                      <Button
                        variant="primary"
                        className="text-xs py-1.5 px-4 font-bold"
                        onClick={() => {
                          markPayoutPaid(p.id, admin?.username || 'finance');
                          showToast(`Disbursed ${formatPKR(p.amount)} to ${p.worker?.name}!`);
                        }}
                      >
                        Mark Paid
                      </Button>
                    ) : (
                      <span className="text-xs text-emerald-700 font-semibold">✓ Paid {formatDate(p.paid_at)}</span>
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
