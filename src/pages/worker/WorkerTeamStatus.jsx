import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import VerifiedTeamBadge from '../../components/VerifiedTeamBadge';
import { useTeam } from '../../context/TeamContext';
import { formatDate, formatPKR, todayISO } from '../../constants/hiring';

export default function WorkerTeamStatus() {
  const navigate = useNavigate();
  const {
    myTeamMember,
    myTeamApplication,
    myAssignments,
    myPenalties,
    switchToIndependentMode,
  } = useTeam();

  const today = todayISO();

  const handleSwitchIndependent = () => {
    switchToIndependentMode();
    navigate('/worker/jobs');
  };

  // Case 1: Approved QuickHire Team Member
  if (myTeamMember) {
    const upcomingDates = (myTeamMember.availableDates || []).filter((d) => d >= today).length;
    const totalPenalties = myPenalties.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    return (
      <div className="p-4 sm:p-8 max-w-4xl space-y-6">
        <div className="bg-[#0A0A0A] text-white rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <VerifiedTeamBadge size="lg" variant="solid" />
            <StatusPill status={myTeamMember.status}>{myTeamMember.status.toUpperCase()}</StatusPill>
          </div>

          <h1 className="text-3xl font-extrabold">You&apos;re on the QuickHire Team</h1>
          <p className="text-sm text-gray-300 max-w-2xl">
            Clients don&apos;t browse your profile — QuickHire automatically assigns you to matching tasks in{' '}
            <strong>{myTeamMember.city}</strong> based on your declared available dates.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/worker/assignments">
              <Button variant="primary" className="text-sm py-2.5 px-5 font-semibold gap-2">
                View My Assignments ({myAssignments.length})
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/worker/availability">
              <Button
                variant="outline"
                className="text-sm py-2.5 px-5 font-semibold border-white/30 text-white hover:bg-white hover:text-[#0A0A0A] gap-2"
              >
                <Calendar className="w-4 h-4" />
                Manage Available Dates ({upcomingDates})
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-1">
            <div className="text-xs text-gray-500 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[#FF6B00]" />
              Pay Model
            </div>
            <div className="text-lg font-extrabold text-[#0A0A0A]">
              {myTeamMember.payModel === 'salary' ? 'Monthly Salary' : 'Task-Based'}
            </div>
            <div className="text-xs text-gray-500">
              {myTeamMember.payModel === 'salary'
                ? `${formatPKR(myTeamMember.monthlySalary || 0)} / month`
                : 'Admin sets pay per job'}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-1">
            <div className="text-xs text-gray-500 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Available Dates
            </div>
            <div className="text-lg font-extrabold text-[#0A0A0A]">{upcomingDates} upcoming</div>
            <div className="text-xs text-gray-500">Used for auto-matching</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-1">
            <div className="text-xs text-gray-500 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              No-Show Penalties
            </div>
            <div className="text-lg font-extrabold text-[#0A0A0A]">{myPenalties.length}</div>
            <div className="text-xs text-gray-500">
              {totalPenalties > 0 ? `${formatPKR(totalPenalties)} total deducted` : 'Clean attendance record'}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-[#0A0A0A]">Team Profile Summary</h2>
          <div className="flex flex-wrap gap-2">
            {(myTeamMember.categories || []).map((cat) => (
              <CategoryChip key={cat} variant="orange">
                {cat}
              </CategoryChip>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
            <div>
              City: <strong className="text-[#0A0A0A]">{myTeamMember.city}</strong>
            </div>
            <div>
              Joined Team: <strong className="text-[#0A0A0A]">{formatDate(myTeamMember.joinedAt)}</strong>
            </div>
            <div>
              Completed Team Jobs: <strong className="text-[#0A0A0A]">{myTeamMember.completedJobs}</strong>
            </div>
            <div>
              Rating: <strong className="text-[#0A0A0A]">{myTeamMember.rating} ★</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Pending Application
  if (myTeamApplication?.status === 'pending') {
    return (
      <div className="p-4 sm:p-8 max-w-3xl space-y-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-amber-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Team Application Under Review</h1>
                <p className="text-xs text-gray-500">Submitted on {formatDate(myTeamApplication.createdAt)}</p>
              </div>
            </div>
            <StatusPill status="pending">PENDING ADMIN REVIEW</StatusPill>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            Our admin team is reviewing your CNIC, categories, and preferred pay model. Once approved, you&apos;ll receive
            the <strong>QuickHire Verified Team</strong> badge and start getting automatic job assignments on your
            selected dates.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAFBFD] border border-gray-100 rounded-xl p-4 text-sm">
            <div>
              <span className="text-xs text-gray-400 block">Preferred Pay Model</span>
              <strong className="text-[#0A0A0A]">
                {myTeamApplication.payModel === 'salary'
                  ? `Monthly Salary${myTeamApplication.expectedSalary ? ` (expected ${formatPKR(myTeamApplication.expectedSalary)})` : ''}`
                  : 'Task-Based (paid per job)'}
              </strong>
            </div>
            <div>
              <span className="text-xs text-gray-400 block">City &amp; Available Dates</span>
              <strong className="text-[#0A0A0A]">
                {myTeamApplication.city} • {myTeamApplication.availableDates.length} dates declared
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {myTeamApplication.categories.map((cat) => (
              <CategoryChip key={cat} variant="orange">
                {cat}
              </CategoryChip>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-gray-500">
              Want to start taking marketplace jobs while you wait?
            </span>
            <Button variant="outline" className="text-xs py-2 px-4 font-semibold" onClick={handleSwitchIndependent}>
              Work Independently Meanwhile
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Rejected Application -> Clear option to switch to Independent Worker
  if (myTeamApplication?.status === 'rejected') {
    return (
      <div className="p-4 sm:p-8 max-w-3xl space-y-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-red-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Team Application Not Approved</h1>
                <p className="text-xs text-gray-500">
                  Reviewed on {formatDate(myTeamApplication.reviewedAt || myTeamApplication.createdAt)}
                </p>
              </div>
            </div>
            <StatusPill status="rejected">NOT SELECTED FOR TEAM</StatusPill>
          </div>

          {myTeamApplication.adminNote && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-900">
              <div className="text-xs font-bold uppercase tracking-wider text-red-700 mb-1">Admin Note</div>
              {myTeamApplication.adminNote}
            </div>
          )}

          <div className="bg-[#FAFBFD] border border-gray-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-[#0A0A0A]">
              <Briefcase className="w-5 h-5 text-[#FF6B00]" />
              You can still earn on QuickHire as an Independent Worker
            </div>
            <p className="text-sm text-gray-600">
              Switch to Independent (Third-Party) mode to post your own services, set your own rates, and apply to open
              client marketplace jobs right away.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button variant="primary" className="text-sm py-2.5 px-6 font-bold gap-2" onClick={handleSwitchIndependent}>
                <CheckCircle2 className="w-4 h-4" />
                Switch to Independent Worker
              </Button>
              <Link to="/become-worker">
                <Button variant="outline" className="text-sm py-2.5 px-5 font-semibold">
                  Re-apply Later
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Case 4: Existing independent worker who hasn't applied to the QuickHire Team yet
  return (
    <div className="p-4 sm:p-8 max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-5">
        <VerifiedTeamBadge size="md" />
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Apply to Join the QuickHire Team</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          You&apos;re currently working as an independent third-party worker. Join our vetted QuickHire Team to get
          automatic job assignments without bidding, choose between <strong>Monthly Salary</strong> or{' '}
          <strong>Task-Based</strong> pay, and earn the mandatory <strong>QuickHire Verified Team</strong> badge.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/become-worker">
            <Button variant="primary" className="text-sm py-3 px-6 font-bold gap-2">
              <ShieldCheck className="w-4 h-4" />
              Apply to QuickHire Team
            </Button>
          </Link>
          <Link to="/worker/dashboard">
            <Button variant="outline" className="text-sm py-3 px-5 font-semibold">
              Stay Independent
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
