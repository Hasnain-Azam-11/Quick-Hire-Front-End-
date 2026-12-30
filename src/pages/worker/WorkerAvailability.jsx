import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, CheckCircle2, ShieldCheck } from 'lucide-react';
import AvailabilityCalendar from '../../components/AvailabilityCalendar';
import { Button } from '../../components/Button';
import { StatusPill } from '../../components/StatusPill';
import VerifiedTeamBadge from '../../components/VerifiedTeamBadge';
import { useTeam } from '../../context/TeamContext';
import { formatDate, todayISO } from '../../constants/hiring';

export default function WorkerAvailability() {
  const { myTeamMember, myTeamApplication, myAssignments, updateMemberAvailability } = useTeam();

  const initialDates = myTeamMember?.availableDates || myTeamApplication?.availableDates || [];
  const [dates, setDates] = useState(initialDates);
  const [saved, setSaved] = useState(false);

  const lockedDates = myAssignments.reduce((acc, item) => {
    if (['assigned', 'in_progress'].includes(item.status) && item.startDate) {
      acc[item.startDate] = item.title;
    }
    return acc;
  }, {});

  const handleSave = () => {
    if (!myTeamMember) return;
    updateMemberAvailability(myTeamMember.id, dates);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!myTeamMember) {
    return (
      <div className="p-4 sm:p-8 max-w-3xl space-y-6">
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-[#FF6B00]" />
            <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Team Availability Calendar</h1>
          </div>
          <p className="text-sm text-gray-600">
            {myTeamApplication?.status === 'pending'
              ? `Your application is currently under review. You declared ${myTeamApplication.availableDates.length} available date(s). Once approved, you can update your schedule here anytime.`
              : 'Join the QuickHire Team to declare available dates for automatic job matching.'}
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

  const today = todayISO();
  const upcomingAssignments = myAssignments
    .filter((a) => ['assigned', 'in_progress'].includes(a.status))
    .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  const upcomingFreeCount = dates.filter((d) => d >= today).length;

  return (
    <div className="p-4 sm:p-8 max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <VerifiedTeamBadge size="sm" />
          <h1 className="text-3xl font-bold text-[#0A0A0A]">My Available Dates</h1>
          <p className="text-gray-600 text-sm">
            Select the dates you&apos;re available to take QuickHire Team jobs. Auto-matching only assigns you on dates
            marked available.
          </p>
        </div>

        <Button variant="primary" className="text-sm py-2.5 px-6 font-bold gap-2 flex-shrink-0" onClick={handleSave}>
          <CheckCircle2 className="w-4 h-4" />
          Save Availability ({upcomingFreeCount})
        </Button>
      </div>

      {saved && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Your available dates have been saved and updated for matching!
        </div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Attendance reminder:</strong> Dates with an assigned job are locked in black. If you cannot attend an
          assigned date, contact Admin immediately — unexcused no-shows dispatch a standby backup worker and add a
          recorded penalty to your account.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <AvailabilityCalendar
          selectedDates={dates}
          onChange={setDates}
          lockedDates={lockedDates}
        />
      </div>

      {/* Upcoming locked assignments */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#FF6B00]" />
            Upcoming Assigned Dates ({upcomingAssignments.length})
          </h2>
          <Link to="/worker/assignments" className="text-xs font-bold text-[#FF6B00]! hover:underline">
            Go to Assignments
          </Link>
        </div>

        {upcomingAssignments.length === 0 ? (
          <p className="text-sm text-gray-500">No active team jobs assigned yet.</p>
        ) : (
          <ul className="space-y-2.5">
            {upcomingAssignments.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-[#FAFBFD] border border-gray-200 rounded-xl px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-bold text-[#0A0A0A]">{a.title}</div>
                  <div className="text-xs text-gray-500">
                    {formatDate(a.startDate)} • {[a.area, a.city].filter(Boolean).join(', ')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={a.assignmentRole === 'backup' ? 'standby' : a.status}>
                    {a.assignmentRole === 'backup' ? 'STANDBY BACKUP' : a.status.replace('_', ' ').toUpperCase()}
                  </StatusPill>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
