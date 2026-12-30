import { ShieldCheck } from 'lucide-react';
import PageShell from '../components/PageShell';
import UnifiedRequestForm from '../components/UnifiedRequestForm';

export default function PostCustomJob() {
  return (
    <PageShell width="max-w-4xl">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF6B00] bg-[#FFF0E6] px-3 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" />
          Unified Service Request
        </div>
        <h1 className="text-3xl font-extrabold text-[#0A0A0A]">Request a Service</h1>
        <p className="text-sm text-gray-600">
          One simple form: book a fixed-price <strong>QuickHire Pro Team</strong> specialist for instant auto-assignment,
          or choose <strong>Freelancer (Economy)</strong> to compare anonymous fare offers.
        </p>
      </div>

      <UnifiedRequestForm />
    </PageShell>
  );
}
