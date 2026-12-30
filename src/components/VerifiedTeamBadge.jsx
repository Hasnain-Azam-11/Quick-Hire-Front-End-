import { ShieldCheck } from 'lucide-react';

// Mandatory badge displayed wherever a QuickHire Team worker is shown to clients, workers, or admins.
export function VerifiedTeamBadge({ size = 'md', variant = 'default', className = '' }) {
  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1',
    md: 'text-xs px-3 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-4 h-4',
  };

  const variants = {
    default: 'bg-[#FFF0E6] text-[#C24E00] border border-[#FF6B00]/30',
    solid: 'bg-[#FF6B00] text-white border border-[#FF6B00]',
    dark: 'bg-[#0A0A0A] text-white border border-white/15',
    emerald: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold whitespace-nowrap ${sizes[size] || sizes.md} ${
        variants[variant] || variants.default
      } ${className}`}
    >
      <ShieldCheck className={`${iconSizes[size] || iconSizes.md} flex-shrink-0`} aria-hidden="true" />
      <span>QuickHire Verified Team</span>
    </span>
  );
}

export default VerifiedTeamBadge;
