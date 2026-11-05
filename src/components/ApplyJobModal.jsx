import { useState } from 'react';
import { CheckCircle2, Loader2, Send, X } from 'lucide-react';
import { Button } from './Button';
import { CategoryChip } from './CategoryChip';
import { useMarketplace } from '../context/MarketplaceContext';
import { describeApiError } from '../api/auth';
import {
  PRICE_UNIT_CHOICES,
  formatDate,
  formatPriceWithUnit,
  toBackendPriceUnit,
} from '../constants/hiring';

const fieldClass =
  'w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]';

// Path A of POST /hiring/deals/: Worker applies to a Client's JobPost with a proposed price, price_unit, and message.
export default function ApplyJobModal({ job, onClose, onApplied }) {
  const { applyToJob, myServices, myWorkerProfile } = useMarketplace();

  const defaultUnit = toBackendPriceUnit(job?.durationUnit || job?.durationType || 'day');
  const matchingService =
    myServices?.find((s) => s.category === job?.category) || myServices?.[0] || null;
  const defaultRate =
    matchingService?.rate ||
    myWorkerProfile?.rates?.[defaultUnit] ||
    myWorkerProfile?.rates?.day ||
    '';

  const [form, setForm] = useState({
    price: defaultRate ? String(defaultRate) : '',
    priceUnit: matchingService?.price_unit || defaultUnit,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!(Number(form.price) > 0)) {
      setError('Please enter your proposed rate (greater than 0).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const createdDeal = await applyToJob(job.id, {
        price: form.price,
        priceUnit: form.priceUnit,
        message: form.message,
      });
      setSent(true);
      onApplied?.(createdDeal);
      setTimeout(onClose, 1500);
    } catch (err) {
      const { form: formErr, fields } = describeApiError(err);
      const firstFieldErr = Object.values(fields)[0];
      setError(formErr || firstFieldErr || 'Could not submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-4 relative border border-gray-200">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-gray-400 hover:text-[#0A0A0A] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-b pb-4 pr-6 space-y-1.5">
          <div className="flex items-center gap-2">
            <CategoryChip variant="orange">{job.category}</CategoryChip>
            <span className="text-xs text-gray-500">
              {job.city}
              {job.area ? `, ${job.area}` : ''}
            </span>
          </div>
          <h3 className="font-bold text-lg text-[#0A0A0A]">{job.title}</h3>
          <p className="text-xs text-gray-500">
            Client: <strong className="text-gray-700">{job.clientName}</strong> • Duration:{' '}
            <strong className="text-gray-700">{job.duration}</strong> • Starts{' '}
            <strong className="text-gray-700">{formatDate(job.startDate)}</strong>
          </p>
        </div>

        {sent ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-lg text-[#0A0A0A]">Application &amp; Offer Sent!</h4>
            <p className="text-xs text-gray-500">
              Your offer of {formatPriceWithUnit(form.price, form.priceUnit)} was sent to{' '}
              {job.clientName}. Track or negotiate under My Applications.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="bg-red-500/10 border border-red-500 text-red-600 px-3 py-2.5 rounded-xl text-xs"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Your Proposed Price (PKR)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  placeholder="e.g. 2500"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Price Unit
                </label>
                <select
                  value={form.priceUnit}
                  onChange={(e) => setForm({ ...form, priceUnit: e.target.value })}
                  className={fieldClass}
                >
                  {PRICE_UNIT_CHOICES.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Message to Client (optional)
              </label>
              <textarea
                rows={3}
                placeholder="Share your relevant experience, availability, and why you're a great fit..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className={fieldClass}
              />
            </div>

            {Number(form.price) > 0 && (
              <div className="flex items-center justify-between bg-[#FFF0E6] rounded-xl px-4 py-3">
                <span className="text-xs font-semibold text-gray-700">Opening Offer</span>
                <span className="font-bold text-[#FF6B00]">
                  {formatPriceWithUnit(form.price, form.priceUnit)}
                </span>
              </div>
            )}

            <div className="pt-1 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                className="text-xs py-2 px-4"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="text-xs py-2 px-6 font-semibold gap-1.5"
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                {submitting ? 'Sending...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
