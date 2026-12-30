import { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldAlert } from 'lucide-react';
import { Button } from '../../components/Button';
import { StatusPill } from '../../components/StatusPill';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR } from '../../constants/hiring';

// Finance Admin Panel: Audit Online, Cash & Disputed Payments (FR-10, BR-8, BR-10)
export default function AdminFinancePayments() {
  const { admin } = useAdminAuth();
  const { payments, requests, workerById, resolveCashDispute } = usePlatform();

  const [filter, setFilter] = useState('all'); // 'all' | 'online' | 'cash' | 'disputed'
  const [toast, setToast] = useState('');

  const rows = useMemo(() => {
    return payments
      .map((p) => {
        const req = requests.find((r) => r.id === p.service_request_id);
        const worker = req?.assigned_worker_id ? workerById.get(req.assigned_worker_id) : null;
        return { ...p, req, worker };
      })
      .filter((row) => {
        if (filter === 'online') return row.method === 'online';
        if (filter === 'cash') return row.method === 'cash';
        if (filter === 'disputed') return row.status === 'disputed';
        return true;
      });
  }, [payments, requests, workerById, filter]);

  const paidRevenue = payments
    .filter((p) => p.status === 'paid')
    .reduce((s, p) => s + (p.commission_rate > 0 ? Number(p.commission_amount) : Number(p.amount)), 0);

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Finance Admin · Payment Audit</span>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Payments &amp; Cash Disputes</h1>
        <p className="text-sm text-gray-600 mt-1">
          Audit every online capture and two-party cash confirmation. Resolve flagged cash disputes and inspect 15% Freelancer commission splits.
        </p>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Confirmed Platform Revenue</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{formatPKR(paidRevenue)}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Total Payment Records</div>
          <div className="text-2xl font-extrabold text-[#0A0A0A] mt-1">{payments.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            Active Cash Disputes
          </div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">
            {payments.filter((p) => p.status === 'disputed').length}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Payments' },
          { id: 'online', label: 'Online' },
          { id: 'cash', label: 'Cash' },
          { id: 'disputed', label: 'Disputed' },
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
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
              <th className="px-5 py-3.5 font-semibold">Payment / Task</th>
              <th className="px-5 py-3.5 font-semibold">Worker &amp; Type</th>
              <th className="px-5 py-3.5 font-semibold">Amount / Split</th>
              <th className="px-5 py-3.5 font-semibold">Method &amp; Cash Proof</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                <td className="px-5 py-3.5">
                  <div className="font-mono text-xs font-bold text-[#0A0A0A] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#FF6B00]" />
                    {p.id}
                  </div>
                  <div className="text-xs text-gray-500 max-w-xs truncate">
                    {p.req?.description || p.service_request_id}
                  </div>
                  <div className="text-[11px] text-gray-400">{formatDate(p.created_at)}</div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="font-bold text-[#0A0A0A]">{p.worker?.name || '—'}</div>
                  {p.worker?.worker_type && (
                    <StatusPill status={p.worker.worker_type}>{p.worker.worker_type.toUpperCase()}</StatusPill>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <div className="font-extrabold text-[#0A0A0A]">{formatPKR(p.amount)}</div>
                  <div className="text-[11px] text-gray-500">
                    {p.commission_rate > 0
                      ? `15% Comm: ${formatPKR(p.commission_amount)} · Worker: ${formatPKR(p.worker_earning)}`
                      : '100% QuickHire (Salaried Team)'}
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs space-y-1">
                  <StatusPill status={p.method}>{p.method.toUpperCase()}</StatusPill>
                  {p.method === 'cash' && (
                    <div className="text-[11px] text-gray-500">
                      Worker: {p.worker_cash_confirmed ? '✓' : '—'} · Client: {p.client_cash_confirmed ? '✓' : '—'}
                    </div>
                  )}
                  {p.dispute_note && <div className="text-[11px] text-red-600">{p.dispute_note}</div>}
                </td>
                <td className="px-5 py-3.5">
                  <StatusPill status={p.status}>{p.status.toUpperCase()}</StatusPill>
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  {p.status === 'disputed' ? (
                    <Button
                      variant="primary"
                      className="text-xs py-1.5 px-3 font-bold"
                      onClick={() => {
                        resolveCashDispute(p.id, 'paid', admin?.username || 'finance');
                        setToast(`Dispute resolved — Payment ${p.id} marked PAID & WorkerDue generated.`);
                        setTimeout(() => setToast(''), 3200);
                      }}
                    >
                      Verify &amp; Mark Paid
                    </Button>
                  ) : (
                    <span className="text-xs text-gray-400">Audited</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
