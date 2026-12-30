import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from './Button';
import VerifiedTeamBadge from './VerifiedTeamBadge';
import { useAuth } from '../context/AuthContext';
import { useTeam } from '../context/TeamContext';
import { CITIES } from '../constants/categories';
import DurationPicker from './DurationPicker';
import {
  dateLabelFor,
  formatDuration,
  formatPKR,
  formatPriceWithUnit,
  isOneOff,
  subcategoriesFor,
  todayISO,
} from '../constants/hiring';
import { durationRulesFor, sanitizeDuration } from '../constants/durationRules';
import { clearJobDraft, loadJobDraft, saveJobDraft } from '../utils/jobDraft';

const EMPTY_FORM = {
  services: [],
  description: '',
  city: '',
  area: '',
  durationType: 'event',
  durationCount: 1,
  startDate: todayISO(),
};

const controlClass = (error) =>
  `w-full px-4 py-3 bg-[#F5F5F5] border-2 rounded-xl text-sm transition-all focus:outline-none focus:ring-4 ${
    error
      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
      : 'border-gray-200 focus:border-[#FF6B00] focus:ring-[#FF6B00]/20'
  }`;

function Field({ label, htmlFor, hint, error, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-[#0A0A0A] mb-2">
        {label}
        {hint && <span className="text-gray-400 font-normal"> {hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-[#EF4444]">{error}</p>}
    </div>
  );
}

function validate(form) {
  const errors = {};
  if (form.description.trim().length < 10) errors.description = 'Tell us a little more (at least 10 characters).';
  if (!form.city) errors.city = 'Choose your city.';
  if (!form.startDate) errors.startDate = 'Pick a date.';
  if (!isOneOff(form.durationType) && form.durationType !== 'permanent') {
    const n = Number(form.durationCount);
    if (!Number.isInteger(n) || n < 1) errors.durationCount = 'Enter a whole number, 1 or more.';
  }
  if (!form.area.trim()) errors.area = 'Enter your area or neighbourhood.';
  return errors;
}

// Primary team-first booking form on CategoryPage: client only describes the task,
// sees the fixed QuickHire Team price, and gets automatically matched to a team worker + backup.
export default function CategoryRequestForm({ category }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { getPriceQuote, createTeamRequest } = useTeam();

  const [restored] = useState(() => loadJobDraft(category.value));
  const rules = durationRulesFor(category.value);
  const services = subcategoriesFor(category.value);

  const [form, setForm] = useState(() => {
    const base = restored ?? {
      ...EMPTY_FORM,
      services: services[0] ? [services[0]] : [],
      city: user?.city || CITIES[0],
      durationType: rules.oneOff.type,
    };
    const duration = sanitizeDuration(rules, { type: base.durationType, count: base.durationCount });
    return { ...base, durationType: duration.type, durationCount: duration.count };
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const primaryService = form.services[0] || '';
  const quote = getPriceQuote({
    category: category.label,
    service: primaryService,
    durationType: form.durationType,
    durationCount: form.durationCount,
  });

  const set = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((key) => delete next[key]);
      return next;
    });
  };

  const toggleService = (name) =>
    set({
      services: form.services.includes(name)
        ? form.services.filter((s) => s !== name)
        : [...form.services, name],
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    const found = validate(form);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }

    if (!isAuthenticated) {
      saveJobDraft(category.value, form);
      navigate(`/register?redirect=${encodeURIComponent(`/categories/${category.value}`)}`);
      return;
    }

    setSubmitting(true);
    const created = createTeamRequest({
      ...form,
      category: category.label,
      service: primaryService,
    });
    clearJobDraft();
    navigate(`/requests/${created.id}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="space-y-1">
          <VerifiedTeamBadge size="sm" />
          <h2 className="text-lg font-extrabold text-[#0A0A0A]">
            Book {category.label} with QuickHire Team
          </h2>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-[11px] font-semibold uppercase text-gray-400">Fixed Rate</div>
          <div className="text-lg font-extrabold text-[#FF6B00]">{formatPKR(quote.total)}</div>
        </div>
      </div>

      {restored && isAuthenticated && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm">
          Welcome! We kept your task details. Review the fixed price below and confirm to match your worker.
        </div>
      )}

      {services.length > 0 && (
        <Field label={`What kind of ${category.label.toLowerCase()} help do you need?`} hint="(pick all that apply)">
          <div className="flex flex-wrap gap-2">
            {services.map((name) => {
              const active = form.services.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleService(name)}
                  aria-pressed={active}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#FF6B00] hover:text-[#FF6B00]'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </Field>
      )}

      <Field label="Describe what you need" htmlFor="cat-req-desc" error={errors.description}>
        <textarea
          id="cat-req-desc"
          rows={4}
          value={form.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="e.g. What the work is, preferred hours, anything our team worker should know or bring..."
          aria-invalid={Boolean(errors.description)}
          className={controlClass(errors.description)}
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="City" htmlFor="cat-req-city" error={errors.city}>
          <select
            id="cat-req-city"
            value={form.city}
            onChange={(e) => set({ city: e.target.value })}
            aria-invalid={Boolean(errors.city)}
            className={controlClass(errors.city)}
          >
            <option value="">Select your city</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Area / neighbourhood" htmlFor="cat-req-area" error={errors.area}>
          <input
            id="cat-req-area"
            type="text"
            value={form.area}
            onChange={(e) => set({ area: e.target.value })}
            placeholder="e.g. DHA Phase 6, Gulberg"
            aria-invalid={Boolean(errors.area)}
            className={controlClass(errors.area)}
          />
        </Field>
      </div>

      <Field label="How long do you need help?" error={errors.durationCount}>
        <DurationPicker
          rules={rules}
          type={form.durationType}
          count={form.durationCount}
          error={errors.durationCount}
          onChange={({ type, count }) => set({ durationType: type, durationCount: count })}
        />
      </Field>

      <Field label={dateLabelFor(form.durationType)} htmlFor="cat-req-date" error={errors.startDate}>
        <input
          id="cat-req-date"
          type="date"
          min={todayISO()}
          value={form.startDate}
          onChange={(e) => set({ startDate: e.target.value })}
          aria-invalid={Boolean(errors.startDate)}
          className={controlClass(errors.startDate)}
        />
      </Field>

      {/* Fixed Price Box */}
      <div className="rounded-2xl bg-[#0A0A0A] text-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8C3A]">
              <Sparkles className="w-3.5 h-3.5" />
              Fixed Team Price
            </div>
            <div className="text-xs text-gray-300 mt-0.5">
              {primaryService || category.label} • {formatDuration(form.durationType, form.durationCount)} (
              {formatPriceWithUnit(quote.unitPrice, quote.unit)})
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">{formatPKR(quote.total)}</div>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-2.5 border-t border-white/10 text-xs text-gray-300">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
            We assign a verified team worker automatically
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Backup replacement on standby
          </span>
        </div>
      </div>

      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-xs text-gray-500">
          {isAuthenticated
            ? 'No team worker free on that date? You will immediately get the option to look at outside workers.'
            : "You'll be asked to create a free account. Your task details are saved while you sign up."}
        </p>
        <Button
          type="submit"
          variant="primary"
          aria-busy={submitting}
          className={`px-8 py-3.5 font-bold text-sm gap-2 flex-shrink-0 ${
            submitting ? 'opacity-80 cursor-wait pointer-events-none' : ''
          }`}
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
          {submitting ? 'Matching Team...' : 'Book QuickHire Team'}
        </Button>
      </div>
    </form>
  );
}
