export function StatusPill({ status, children }) {
  const key = String(status || 'pending').toLowerCase();
  const styles = {
    pending: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30',
    open_for_bids: 'bg-sky-50 text-sky-700 border-sky-200',
    waiting_client_fallback: 'bg-amber-50 text-amber-800 border-amber-300',
    pending_match: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30',
    negotiating: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30',
    no_team_available: 'bg-amber-50 text-amber-800 border-amber-300',
    confirmed: 'bg-[#22C55E]/10 text-[#15803D] border-[#22C55E]/30',
    agreed: 'bg-[#22C55E]/10 text-[#15803D] border-[#22C55E]/30',
    assigned: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    in_progress: 'bg-[#3B82F6]/10 text-[#1D4ED8] border-[#3B82F6]/30',
    completed: 'bg-[#0A0A0A]/10 text-[#0A0A0A] border-[#0A0A0A]/20',
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    settled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    unpaid: 'bg-amber-50 text-amber-800 border-amber-300',
    disputed: 'bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30',
    timeout: 'bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30',
    pro: 'bg-[#FF6B00]/10 text-[#C24E00] border-[#FF6B00]/30',
    team: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    freelancer: 'bg-purple-50 text-purple-700 border-purple-200',
    online: 'bg-sky-50 text-sky-700 border-sky-200',
    cash: 'bg-amber-50 text-amber-800 border-amber-300',
    active: 'bg-[#FF6B00]/10 text-[#C24E00] border-[#FF6B00]/30',
    cancelled: 'bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30',
    rejected: 'bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30',
    withdrawn: 'bg-gray-100 text-gray-600 border-gray-200',
    accepted: 'bg-[#22C55E]/10 text-[#15803D] border-[#22C55E]/30',
    declined: 'bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30',
    inactive: 'bg-gray-100 text-gray-600 border-gray-200',
    suspended: 'bg-red-50 text-red-700 border-red-200',
    verified: 'bg-[#22C55E]/10 text-[#15803D] border-[#22C55E]/30',
    unverified: 'bg-gray-100 text-gray-600 border-gray-200',
    team_100: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    free_15: 'bg-purple-50 text-purple-700 border-purple-200',
    monthly_salary: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    freelancer_payout: 'bg-purple-50 text-purple-700 border-purple-200',
    super_admin: 'bg-[#0A0A0A] text-white border-[#0A0A0A]',
    dispatcher: 'bg-sky-50 text-sky-700 border-sky-200',
    finance: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${
        styles[key] || styles.pending
      }`}
    >
      {children}
    </span>
  );
}
