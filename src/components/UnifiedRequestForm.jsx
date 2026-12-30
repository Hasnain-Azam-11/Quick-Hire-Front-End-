import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Button } from './Button';
import { CITIES } from '../constants/categories';
import { formatPKR, formatPriceWithUnit, todayISO } from '../constants/hiring';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';

const inputClass = (err) =>
  `w-full px-4 py-3 bg-[#F5F5F5] border-2 rounded-xl text-sm font-medium transition-all focus:outline-none focus:ring-4 ${
    err
      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
      : 'border-gray-200 focus:border-[#FF6B00] focus:ring-[#FF6B00]/20'
  }`;

export default function UnifiedRequestForm({ defaultCategorySlug = '' }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { categories, workers, createServiceRequest } = usePlatform();

  const activeCategories = useMemo(() => categories.filter((c) => c.is_active), [categories]);

  const initialCat = useMemo(() => {
    if (defaultCategorySlug) {
      const match = activeCategories.find((c) => c.slug === defaultCategorySlug);
      if (match) return match;
    }
    return activeCategories[0] || null;
  }, [activeCategories, defaultCategorySlug]);

  const [form, setForm] = useState({
    category_id: initialCat?.id || '',
    tier: 'pro', // 'pro' | 'freelancer'
    description: '',
    city: user?.city || CITIES[0],
    area: '',
    address: '',
    scheduled_date: todayISO(),
    scheduled_time: '14:00',
    payment_method: 'cash', // 'online' | 'cash'
    offered_price: initialCat ? String(Math.round(initialCat.pro_fixed_price * 0.85)) : '1500',
  });
  const [errors, setErrors] = useState({});

  const selectedCategory =
    activeCategories.find((c) => c.id === form.category_id) || activeCategories[0] || null;

  // Live availability hint for Pro tier (shows whether salaried Team workers are online in selected city+category)
  const onlineTeamCount = useMemo(() => {
    if (!selectedCategory) return 0;
    return workers.filter(
      (w) =>
        w.worker_type === 'team' &&
        w.is_verified &&
        w.is_available &&
        w.category_id === selectedCategory.id &&
        w.city.toLowerCase() === form.city.toLowerCase()
    ).length;
  }, [workers, selectedCategory, form.city]);

  const update = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
  };

  const handleCategoryChange = (nextId) => {
    const nextCat = activeCategories.find((c) => c.id === nextId);
    update({
      category_id: nextId,
      offered_price: nextCat ? String(Math.round(nextCat.pro_fixed_price * 0.85)) : form.offered_price,
    });
  };

  const validate = () => {
    const e = {};
    if (!selectedCategory) e.category_id = 'Select a service category.';
    if (form.description.trim().length < 10) e.description = 'Describe your task in at least 10 characters.';
    if (!form.area.trim()) e.area = 'Enter your area or neighbourhood (e.g. DHA Phase 5).';
    if (form.address.trim().length < 6) e.address = 'Enter your full street address (hidden until a worker is assigned).';
    if (!form.scheduled_date) e.scheduled_date = 'Pick a scheduled date.';
    if (!form.scheduled_time) e.scheduled_time = 'Pick a scheduled time.';
    if (form.tier === 'freelancer' && !(Number(form.offered_price) > 0)) {
      e.offered_price = 'Enter a valid offered fare in PKR.';
    }
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/post-job' } });
      return;
    }
    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const created = createServiceRequest(
      {
        ...form,
        category_id: selectedCategory.id,
      },
      user
    );
    navigate(`/requests/${created.id}`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Tier Selection (FR-4) */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-[#0A0A0A]">
          1. Choose Service Tier
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => update({ tier: 'pro' })}
            className={`text-left p-5 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
              form.tier === 'pro'
                ? 'border-[#FF6B00] bg-[#FFF0E6]/60 shadow-sm'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0A0A0A]">
                <ShieldCheck className="w-5 h-5 text-[#FF6B00]" />
                QuickHire Pro (Team)
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FF6B00] text-white uppercase">
                Fixed Price
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Auto-assigned instantly to our verified salaried staff. Fixed company rate, zero bargaining, cannot be rejected.
            </p>
            {selectedCategory && (
              <div className="pt-1 flex items-center justify-between text-xs">
                <span className="font-extrabold text-[#FF6B00] text-base">
                  {formatPriceWithUnit(selectedCategory.pro_fixed_price, selectedCategory.price_unit)}
                </span>
                <span className={onlineTeamCount > 0 ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                  {onlineTeamCount > 0
                    ? `${onlineTeamCount} Team ${onlineTeamCount === 1 ? 'worker' : 'workers'} online in ${form.city}`
                    : `All Team busy in ${form.city} (fallback prompt)`}
                </span>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => update({ tier: 'freelancer' })}
            className={`text-left p-5 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
              form.tier === 'freelancer'
                ? 'border-purple-600 bg-purple-50/60 shadow-sm'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0A0A0A]">
                <Tag className="w-5 h-5 text-purple-600" />
                Freelancer (Economy)
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-600 text-white uppercase">
                InDrive Bidding
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Offer your own fare. Verified city freelancers accept or counter anonymously (you compare Price + ★ Rating only).
            </p>
            <div className="pt-1 text-xs font-semibold text-purple-700 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              100% Anonymous Bids · No Contact Leakage
            </div>
          </button>
        </div>
      </div>

      {/* Category & Fare */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="req-category" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
            Service Category
          </label>
          <select
            id="req-category"
            value={selectedCategory?.id || ''}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className={inputClass(errors.category_id)}
          >
            {activeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — Pro Rate: {formatPriceWithUnit(c.pro_fixed_price, c.price_unit)}
              </option>
            ))}
          </select>
          {errors.category_id && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.category_id}</p>}
        </div>

        {form.tier === 'freelancer' ? (
          <div>
            <label htmlFor="req-fare" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
              Your Offered Fare (PKR)
            </label>
            <input
              id="req-fare"
              type="number"
              min="100"
              step="50"
              value={form.offered_price}
              onChange={(e) => update({ offered_price: e.target.value })}
              placeholder="e.g. 2000"
              className={inputClass(errors.offered_price)}
            />
            {errors.offered_price ? (
              <p className="mt-1.5 text-xs text-[#EF4444]">{errors.offered_price}</p>
            ) : (
              <p className="mt-1 text-[11px] text-gray-500">
                Freelancers can accept {formatPKR(Number(form.offered_price) || 0)} or send a counter-offer.
              </p>
            )}
          </div>
        ) : (
          <div className="bg-[#FFF0E6] border border-[#FF6B00]/25 rounded-xl px-4 py-3 flex flex-col justify-center">
            <div className="text-xs font-semibold text-gray-600">Locked Pro Fixed Rate (BR-5)</div>
            <div className="text-xl font-extrabold text-[#FF6B00]">
              {selectedCategory
                ? formatPriceWithUnit(selectedCategory.pro_fixed_price, selectedCategory.price_unit)
                : '—'}
            </div>
            <div className="text-[11px] text-gray-500">Set by Super Admin · Zero bargaining</div>
          </div>
        )}
      </div>

      {/* Job Description */}
      <div>
        <label htmlFor="req-desc" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
          Job Description
        </label>
        <textarea
          id="req-desc"
          rows={3}
          value={form.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder="Describe what needs to be done, tools needed, or any helpful notes..."
          className={inputClass(errors.description)}
        />
        {errors.description && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.description}</p>}
      </div>

      {/* City, Area & Full Street Address */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="req-city" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
            City
          </label>
          <select
            id="req-city"
            value={form.city}
            onChange={(e) => update({ city: e.target.value })}
            className={inputClass(errors.city)}
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="req-area" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
            Area / Sector
          </label>
          <input
            id="req-area"
            type="text"
            value={form.area}
            onChange={(e) => update({ area: e.target.value })}
            placeholder="e.g. DHA Phase 5, Gulberg, Clifton"
            className={inputClass(errors.area)}
          />
          {errors.area && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.area}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="req-address" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
          Full Street Address
        </label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            id="req-address"
            type="text"
            value={form.address}
            onChange={(e) => update({ address: e.target.value })}
            placeholder="House / Flat #, Street #, Block, Landmark"
            className={`${inputClass(errors.address)} pl-10`}
          />
        </div>
        {errors.address ? (
          <p className="mt-1.5 text-xs text-[#EF4444]">{errors.address}</p>
        ) : (
          <p className="mt-1.5 text-[11px] text-gray-500 flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-600" />
            Street address is only revealed after a worker is assigned. Your phone number stays masked at all times (BR-1).
          </p>
        )}
      </div>

      {/* Scheduled Date & Time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="req-date" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#FF6B00]" />
              Scheduled Date
            </span>
          </label>
          <input
            id="req-date"
            type="date"
            min={todayISO()}
            value={form.scheduled_date}
            onChange={(e) => update({ scheduled_date: e.target.value })}
            className={inputClass(errors.scheduled_date)}
          />
          {errors.scheduled_date && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.scheduled_date}</p>}
        </div>

        <div>
          <label htmlFor="req-time" className="block text-sm font-semibold text-[#0A0A0A] mb-2">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FF6B00]" />
              Scheduled Time
            </span>
          </label>
          <input
            id="req-time"
            type="time"
            value={form.scheduled_time}
            onChange={(e) => update({ scheduled_time: e.target.value })}
            className={inputClass(errors.scheduled_time)}
          />
          {errors.scheduled_time && <p className="mt-1.5 text-xs text-[#EF4444]">{errors.scheduled_time}</p>}
        </div>
      </div>

      {/* Preferred Payment Method (Online vs Cash) */}
      <div className="space-y-2.5">
        <label className="block text-sm font-bold text-[#0A0A0A]">Preferred Payment Method</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => update({ payment_method: 'cash' })}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
              form.payment_method === 'cash'
                ? 'border-[#FF6B00] bg-[#FFF0E6]/40'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Banknote className="w-5 h-5 text-[#FF6B00] flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#0A0A0A]">Cash on Completion</div>
              <div className="text-[11px] text-gray-500">
                Two-party cash proof: both worker &amp; you confirm exact handover in-app.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => update({ payment_method: 'online' })}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
              form.payment_method === 'online'
                ? 'border-[#FF6B00] bg-[#FFF0E6]/40'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <CreditCard className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#0A0A0A]">Pay Online</div>
              <div className="text-[11px] text-gray-500">
                Digital receipt captured upon task completion; zero cash handling.
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Submit */}
      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          {form.tier === 'pro'
            ? 'Instant workload-balanced Team auto-assignment.'
            : 'Broadcasts anonymously to verified freelancers in your city.'}
        </div>
        <Button type="submit" variant="primary" className="px-8 py-3.5 font-bold text-sm">
          {form.tier === 'pro'
            ? `Submit Pro Request (${selectedCategory ? formatPKR(selectedCategory.pro_fixed_price) : ''})`
            : `Post Freelancer Request (${formatPKR(Number(form.offered_price) || 0)})`}
        </Button>
      </div>
    </form>
  );
}
