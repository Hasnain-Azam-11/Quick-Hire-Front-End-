import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Play,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import VerifiedTeamBadge from '../../components/VerifiedTeamBadge';
import { useTeam } from '../../context/TeamContext';
import { TEAM_REQUEST_STATUS_LABELS } from '../../api/teamRequests';
import { formatDate, formatDuration, formatPKR } from '../../constants/hiring';

export default function WorkerAssignments() {
  const { myTeamMember, myAssignments, myPenalties, updateAssignmentStatus } = useTeam();
  const [filter, setFilter] = useState('all'); // 'all' | 'primary' | 'backup'
  const [toast, setToast] = useState('');

  if (!myTeamMember) {
    return (
      <div className="p-4 sm:p-8 max-w-3xl">
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm space-y-4">
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">QuickHire Team Assignments</h1>
          <p className="text-sm text-gray-600">
            This page is for approved QuickHire Team members. Check your team status or apply to join the team.
          </p>
          <Link to="/worker/team-status">
            <Button variant="primary" className="text-sm py-2.5 px-6 font-semibold">
              View Team Status
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const primaryList = myAssignments.filter((a) => a.assignmentRole === 'primary');
  const backupList = myAssignments.filter((a) => a.assignmentRole === 'backup');
  const visible =
    filter === 'primary' ? primaryList : filter === 'backup' ? backupList : myAssignments;

  const totalPenaltyPKR = myPenalties.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const handleTransition = (assignment, nextStatus) => {
    updateAssignmentStatus(assignment.id, nextStatus);
    setToast(
      nextStatus === 'in_progress'
        ? `Started "${assignment.title}".`
        : `Marked "${assignment.title}" as completed!`
    );
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <VerifiedTeamBadge size="sm" />
          <h1 className="text-3xl font-bold text-[#0A0A0A]">My Team Assignments</h1>
          <p className="text-gray-600 text-sm">
            Jobs are automatically assigned to you based on your declared available dates. Start and complete active
            jobs below.
          </p>
        </div>

        <Link to="/worker/availability">
          <Button variant="outline" className="text-sm py-2.5 px-5 font-semibold gap-2">
            <Calendar className="w-4 h-4" />
            Update Available Dates
          </Button>
        </Link>
      </div>

      {toast && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {toast}
        </div>
      )}

      {/* Filter pills */}
      <div className="flex flex-wrap bg-gray-200 p-1 rounded-xl w-fit gap-1">
        {[
          { id: 'all', label: `All (${myAssignments.length})` },
          { id: 'primary', label: `Primary Assigned (${primaryList.length})` },
          { id: 'backup', label: `Standby Backup (${backupList.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              filter === t.id ? 'bg-white text-[#0A0A0A] shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Assignments list */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-3">
          <ShieldCheck className="w-10 h-10 text-gray-300 mx-auto" />
          <h2 className="text-lg font-bold text-[#0A0A0A]">No Assignments Yet</h2>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Make sure your upcoming available dates are selected so the QuickHire matching engine can dispatch tasks to
            you automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((job) => {
            const isBackup = job.assignmentRole === 'backup';
            return (
              <div
                key={job.id}
                className={`bg-white rounded-2xl p-6 shadow-sm border space-y-4 ${
                  isBackup ? 'border-sky-200' : 'border-gray-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {isBackup ? (
                        <StatusPill status="standby">STANDBY BACKUP</StatusPill>
                      ) : (
                        <StatusPill status={job.status}>
                          {(TEAM_REQUEST_STATUS_LABELS[job.status] || job.status).toUpperCase()}
                        </StatusPill>
                      )}
                      <CategoryChip variant="orange">{job.category}</CategoryChip>
                      {job.service && (
                        <span className="px-2.5 py-0.5 bg-[#F5F5F5] text-gray-600 rounded-full text-xs font-medium">
                          {job.service}
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl font-bold text-[#0A0A0A]">{job.title}</h2>
                  </div>

                  {/* Payout badge */}
                  <div className="bg-[#FAFBFD] border border-gray-200 rounded-xl px-4 py-2.5 text-left sm:text-right flex-shrink-0">
                    <div className="text-[11px] font-semibold text-gray-400 flex items-center sm:justify-end gap-1">
                      <Wallet className="w-3.5 h-3.5 text-[#FF6B00]" />
                      Your Pay
                    </div>
                    {myTeamMember.payModel === 'salary' ? (
                      <div className="text-sm font-bold text-indigo-700">Monthly Salary</div>
                    ) : job.taskPay != null ? (
                      <div className="text-base font-extrabold text-[#FF6B00]">{formatPKR(job.taskPay)}</div>
                    ) : (
                      <div className="text-xs font-semibold text-gray-500">Set by Admin per job</div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">{job.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-600 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span>
                      Client: <strong className="text-[#0A0A0A]">{job.clientName}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>
                      {formatDate(job.startDate)} • {formatDuration(job.durationType, job.durationCount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{[job.area, job.city].filter(Boolean).join(', ')}</span>
                  </div>
                </div>

                {isBackup ? (
                  <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-sky-900">
                    You are on <strong>standby backup</strong> for this date. Stay reachable — if the primary worker is
                    unable to attend, Admin will dispatch you automatically.
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    {job.status === 'assigned' && (
                      <Button
                        variant="primary"
                        className="text-xs py-2.5 px-5 font-bold gap-1.5"
                        onClick={() => handleTransition(job, 'in_progress')}
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start Job
                      </Button>
                    )}
                    {job.status === 'in_progress' && (
                      <Button
                        variant="primary"
                        className="text-xs py-2.5 px-5 font-bold gap-1.5 bg-emerald-600! hover:bg-emerald-700!"
                        onClick={() => handleTransition(job, 'completed')}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Completed
                      </Button>
                    )}
                    {job.status === 'completed' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
                        <CheckCircle2 className="w-4 h-4" />
                        Job Completed
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Penalties & Attendance Record */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Penalties &amp; Attendance Record
          </h2>
          <span className="text-xs font-bold text-gray-500">
            Total deductions: <strong className="text-red-600">{formatPKR(totalPenaltyPKR)}</strong>
          </span>
        </div>

        {myPenalties.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>No penalties on your record. Keep up the reliable attendance!</span>
          </div>
        ) : (
          <div className="space-y-3">
            {myPenalties.map((p) => (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-red-50/60 border border-red-200 rounded-xl p-4"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-red-900">
                    {p.requestTitle || 'Attendance Penalty'}
                  </div>
                  <p className="text-xs text-red-800">{p.reason}</p>
                  <div className="text-[11px] text-red-600">Recorded {formatDate(p.createdAt)}</div>
                </div>
                <div className="text-sm font-extrabold text-red-700 flex-shrink-0">
                  − {formatPKR(p.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
