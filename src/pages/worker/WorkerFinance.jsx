import { useMemo } from 'react';
import { Banknote, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { StatusPill } from '../../components/StatusPill';
import { useAuth } from '../../context/AuthContext';
import { usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR } from '../../constants/hiring';

// Shared Worker Finance View (GET /finance/my-dues/ & GET /finance/my-payouts/)
// Adapts automatically for Salaried Team Members (100% cash dues + monthly salaries)
// vs Independent Freelancers (15% cash commission dues + 85% online payouts).
export default function WorkerFinance() {
  const { workerBio, workerType } = useAuth();
  const { workerDues, payouts } = usePlatform();

  const isTeam = workerType === 'team';

  const myDues = useMemo(
    () => workerDues.filter((d) => d.worker_id === workerBio?.id),
    [workerDues, workerBio?.id]
  );

  const myPayouts = useMemo(
    () => payouts.filter((p) => p.worker_id === workerBio?.id),
    [payouts, workerBio?.id]
  );

  const unpaidTotal = myDues
    .filter((d) => d.status === 'unpaid')
    .reduce((s, d) => s + Number(d.amount_due || 0), 0);

  const settledTotal = myDues
    .filter((d) => d.status === 'settled')
    .reduce((s, d) => s + Number(d.amount_due || 0), 0);

  const paidPayoutTotal = myPayouts
    .filter((p) => p.status === 'paid')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-5xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
          {isTeam ? 'Team Member Finance Ledger' : 'Freelancer Commission & Payout Ledger'}
        </span>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">
          {isTeam ? 'Cash Dues (100%) & Monthly Salaries' : 'Earnings, 15% Cash Dues & Payouts'}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {isTeam
            ? 'Deposit 100% of collected cash on Pro jobs to QuickHire. Finance Admin verifies deposits and processes monthly salary slips.'
            : 'Cash jobs generate a 15% commission due to QuickHire; online jobs credit 85% directly to your payout ledger.'}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-600" />
            Unpaid Cash Dues Owed
          </div>
          <div className="text-2xl font-extrabold text-[#FF6B00]">{formatPKR(unpaidTotal)}</div>
          <div className="text-[11px] text-gray-400">
            {isTeam ? '100% of cash collected on Pro jobs' : '15% commission on cash jobs'}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Settled Deposits
          </div>
          <div className="text-2xl font-extrabold text-emerald-700">{formatPKR(settledTotal)}</div>
          <div className="text-[11px] text-gray-400">Verified by Finance Admin</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-indigo-600" />
            {isTeam ? 'Salaries Received' : 'Online Payouts Received'}
          </div>
          <div className="text-2xl font-extrabold text-[#0A0A0A]">{formatPKR(paidPayoutTotal)}</div>
          <div className="text-[11px] text-gray-400">
            {isTeam ? `Monthly rate: ${formatPKR(workerBio?.monthly_salary || 0)}` : '85% online job earnings'}
          </div>
        </div>
      </div>

      {/* Cash Dues Table */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Banknote className="w-5 h-5 text-[#FF6B00]" />
          <h2 className="font-extrabold text-[#0A0A0A]">Cash Dues Owed to QuickHire ({myDues.length})</h2>
        </div>

        {myDues.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No cash dues recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="px-5 py-3 font-semibold">Due ID</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Amount Due</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Settled Info</th>
                </tr>
              </thead>
              <tbody>
                {myDues.map((d) => (
                  <tr key={d.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3 font-mono text-xs text-gray-600">{d.id}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={d.due_type}>
                        {d.due_type === 'team_100' ? 'TEAM 100% CASH' : 'FREELANCER 15% COMM'}
                      </StatusPill>
                    </td>
                    <td className="px-5 py-3 font-extrabold text-[#0A0A0A]">{formatPKR(d.amount_due)}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={d.status}>{d.status.toUpperCase()}</StatusPill>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-500">
                      {d.status === 'settled'
                        ? `Settled by ${d.settled_by} on ${formatDate(d.settled_at)}`
                        : 'Pending deposit verification'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Payouts / Salary Slips Table */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-indigo-600" />
          <h2 className="font-extrabold text-[#0A0A0A]">
            {isTeam ? `Monthly Salary Slips (${myPayouts.length})` : `85% Online Payout History (${myPayouts.length})`}
          </h2>
        </div>

        {myPayouts.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No payouts recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="px-5 py-3 font-semibold">Payout ID</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Period</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Processed</th>
                </tr>
              </thead>
              <tbody>
                {myPayouts.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3 font-mono text-xs text-gray-600">{p.id}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={p.payout_type}>
                        {p.payout_type === 'monthly_salary' ? 'MONTHLY SALARY' : '85% ONLINE PAYOUT'}
                      </StatusPill>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-600">{p.period_month || formatDate(p.created_at)}</td>
                    <td className="px-5 py-3 font-extrabold text-emerald-700">{formatPKR(p.amount)}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={p.status}>{p.status.toUpperCase()}</StatusPill>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-500">
                      {p.status === 'paid'
                        ? `Paid by ${p.processed_by} on ${formatDate(p.paid_at)}`
                        : 'Pending disbursement'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
