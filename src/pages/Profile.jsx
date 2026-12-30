import { Link } from 'react-router-dom';
import {
  AtSign,
  BadgeCheck,
  Briefcase,
  ClipboardList,
  Mail,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import PageShell from '../components/PageShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { StatusPill } from '../components/StatusPill';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-[#F5F5F5] text-gray-500 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-gray-400">{label}</div>
        <div className="text-sm font-semibold text-[#0A0A0A] break-words">
          {children || <span className="text-gray-400 font-normal">Not added</span>}
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, isWorker, workerType, verificationStatus, workerHomePath } = useAuth();
  const { requests, reviews } = usePlatform();

  const myReqCount = requests.filter((r) => r.client_id === (user?.id || user?.username)).length;
  const myRevCount = reviews.filter((r) => r.client_id === (user?.id || user?.username)).length;

  return (
    <PageShell>
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
        <Avatar name={user?.name || 'Me'} size="xl" />
        <div className="flex-1 min-w-0 space-y-2">
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] break-words">{user?.name}</h1>
          <div className="text-gray-500 text-sm">@{user?.username}</div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="px-3 py-1 bg-[#0A0A0A] text-white text-xs font-bold rounded-full">Client</span>
            {isWorker && (
              <span className="px-3 py-1 bg-[#FF6B00] text-white text-xs font-bold rounded-full inline-flex items-center gap-1">
                <BadgeCheck className="w-3.5 h-3.5" />
                {workerType === 'team' ? 'QuickHire Pro Team' : 'Verified Freelancer'}
              </span>
            )}
            {verificationStatus === 'pending' && (
              <StatusPill status="pending">Worker Application Pending</StatusPill>
            )}
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-bold text-[#0A0A0A]">Account Details</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <InfoRow icon={AtSign} label="Username">@{user?.username}</InfoRow>
            <InfoRow icon={Mail} label="Email">{user?.email}</InfoRow>
            <InfoRow icon={Phone} label="Phone Number (Private — Masked on Tasks)">{user?.phone}</InfoRow>
            <InfoRow icon={ClipboardList} label="Total Service Requests">{myReqCount}</InfoRow>
            <InfoRow icon={Star} label="Reviews Submitted">{myRevCount}</InfoRow>
          </div>
        </section>

        <aside className="space-y-4">
          {isWorker ? (
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2">
                {workerType === 'team' ? (
                  <ShieldCheck className="w-5 h-5 text-[#FF6B00]" />
                ) : (
                  <Briefcase className="w-5 h-5 text-purple-600" />
                )}
                <h2 className="font-bold text-[#0A0A0A]">
                  {workerType === 'team' ? 'QuickHire Pro Team' : 'Freelancer Account'}
                </h2>
              </div>
              <p className="text-xs text-gray-500">
                {workerType === 'team'
                  ? 'You are a verified salaried Team Member receiving auto-assigned Pro tasks.'
                  : 'You are a verified Freelancer eligible to bid on open city/category requests (15% fee).'}
              </p>
              <Link to={workerHomePath}>
                <Button variant="primary" fullWidth className="text-xs py-2.5 font-bold">
                  Open Worker Dashboard
                </Button>
              </Link>
            </section>
          ) : (
            <section className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C3A] rounded-2xl p-6 text-white shadow-lg space-y-3">
              <h2 className="font-bold text-lg">Want to work with QuickHire?</h2>
              <p className="text-sm text-white/90">
                Submit your Worker Bio &amp; CNIC. Super Admin will review and approve you as a salaried Team Member or Freelancer.
              </p>
              <Link to="/become-worker">
                <Button variant="outline" fullWidth className="border-white text-white hover:bg-white hover:text-[#FF6B00] text-xs py-2.5 font-bold">
                  {verificationStatus === 'pending' ? 'Check Application Status' : 'Apply as Worker'}
                </Button>
              </Link>
            </section>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
