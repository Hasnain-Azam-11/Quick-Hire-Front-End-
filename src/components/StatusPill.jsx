export function StatusPill({ status, children }) {
  const key = String(status || 'pending').toLowerCase();
  const styles = {
    pending: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20',
    negotiating: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20',
    confirmed: 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20',
    agreed: 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20',
    in_progress: 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20',
    completed: 'bg-[#0A0A0A]/10 text-[#0A0A0A] border-[#0A0A0A]/20',
    active: 'bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/20',
    cancelled: 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20',
    accepted: 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20',
    declined: 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20',
    superseded: 'bg-gray-100 text-gray-500 border-gray-200',
    expired: 'bg-gray-100 text-gray-500 border-gray-200',
    verified: 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20',
    unverified: 'bg-gray-100 text-gray-600 border-gray-200',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${styles[key] || styles.pending}`}>
      {children}
    </span>
  );
}