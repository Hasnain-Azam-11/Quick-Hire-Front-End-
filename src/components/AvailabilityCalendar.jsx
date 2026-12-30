import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { todayISO } from '../constants/hiring';

function toISO(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function addDaysISO(baseIso, offset) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return toISO(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

// Interactive multi-date availability picker used during team onboarding, worker availability
// management, and admin roster overrides.
export default function AvailabilityCalendar({
  selectedDates = [],
  onChange,
  lockedDates = {}, // { 'YYYY-MM-DD': 'Job title' }
  compact = false,
}) {
  const today = todayISO();
  const [y0, m0] = today.split('-').map(Number);
  const [view, setView] = useState({ year: y0, month: m0 - 1 });

  const selectedSet = new Set(selectedDates);
  const { year, month } = view;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7; // Monday start
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta) => {
    const dt = new Date(year, month + delta, 1);
    setView({ year: dt.getFullYear(), month: dt.getMonth() });
  };

  const toggleDate = (iso) => {
    if (iso < today || lockedDates[iso]) return;
    const next = selectedSet.has(iso)
      ? selectedDates.filter((d) => d !== iso)
      : [...selectedDates, iso].sort();
    onChange(next);
  };

  const selectNextDays = (count) => {
    const next = new Set(selectedDates);
    for (let i = 0; i < count; i += 1) {
      next.add(addDaysISO(today, i));
    }
    onChange(Array.from(next).sort());
  };

  const selectMonthWeekdays = () => {
    const next = new Set(selectedDates);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toISO(year, month, day);
      if (iso < today) continue;
      const dow = new Date(year, month, day).getDay();
      if (dow !== 0 && dow !== 6) next.add(iso);
    }
    onChange(Array.from(next).sort());
  };

  const clearUnlocked = () => {
    onChange(selectedDates.filter((d) => Boolean(lockedDates[d])));
  };

  const upcomingCount = selectedDates.filter((d) => d >= today).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-bold text-[#0A0A0A] min-w-[140px] text-center">{monthLabel}</span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => selectNextDays(7)}
            className="px-3 py-1.5 rounded-lg bg-[#FFF0E6] text-[#C24E00] font-semibold hover:bg-[#FF6B00] hover:text-white transition-colors cursor-pointer"
          >
            + Next 7 days
          </button>
          <button
            type="button"
            onClick={selectMonthWeekdays}
            className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors cursor-pointer"
          >
            + Weekdays
          </button>
          {upcomingCount > 0 && (
            <button
              type="button"
              onClick={clearUnlocked}
              className="px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-600 font-semibold cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-gray-400">
        {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const iso = toISO(year, month, day);
          const isPast = iso < today;
          const lockedJob = lockedDates[iso];
          const isSelected = selectedSet.has(iso);
          const isToday = iso === today;

          return (
            <button
              key={iso}
              type="button"
              disabled={isPast || Boolean(lockedJob)}
              onClick={() => toggleDate(iso)}
              aria-pressed={isSelected}
              aria-label={`${iso}${lockedJob ? `, assigned to ${lockedJob}` : isSelected ? ', available' : ', unavailable'}`}
              title={lockedJob ? `Assigned: ${lockedJob}` : undefined}
              className={`relative rounded-xl border text-xs font-bold transition-all flex flex-col items-center justify-center ${
                compact ? 'min-h-[42px] p-1' : 'min-h-[56px] p-1.5'
              } ${
                lockedJob
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] cursor-not-allowed'
                  : isPast
                  ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'
                  : isSelected
                  ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-xs cursor-pointer hover:bg-[#e55f00]'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer'
              } ${isToday && !isSelected && !lockedJob ? 'ring-2 ring-[#FF6B00]/40' : ''}`}
            >
              <span>{day}</span>
              {lockedJob ? (
                <span className="flex items-center gap-0.5 text-[9px] font-semibold text-[#FF8C3A] mt-0.5 max-w-full truncate">
                  <Lock className="w-2.5 h-2.5 flex-shrink-0" />
                  {!compact && <span className="truncate">Booked</span>}
                </span>
              ) : isSelected && !compact ? (
                <span className="text-[9px] font-medium opacity-90 mt-0.5">Free</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#FF6B00]" />
            Available ({upcomingCount} upcoming)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#0A0A0A]" />
            Assigned job (locked)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded border border-gray-300 bg-white" />
            Unavailable
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-gray-400">
          <Calendar className="w-3.5 h-3.5" />
          Click any future date to toggle
        </span>
      </div>
    </div>
  );
}
