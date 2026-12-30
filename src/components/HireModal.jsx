import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { useMarketplace } from '../context/MarketplaceContext';
import { describeApiError } from '../api/auth';
import {
  PRICE_UNIT_CHOICES,
  findCategory,
  formatPriceWithUnit,
  todayISO,
} from '../constants/hiring';

const fieldClass =
  'w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]';

// Path B of POST /hiring/deals/: Client requests a Worker's WorkerService with an opening offer.
export default function HireModal({ worker, onClose }) {
  const { createOffer } = useMarketplace();

  const [form, setForm] = useState({
    priceUnit: worker.priceUnit || 'day',
    startDate: '',
    rate: String(worker.rate || ''),
    note: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!(Number(form.rate) > 0)) {
      setError('Please enter an offer price greater than 0.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await createOffer(worker.id, {
        price: form.rate,
        priceUnit: form.priceUnit,
        startDate: form.startDate,
        note: form.note,
      });
      setSent(true);
      setTimeout(onClose, 1800);
    } catch (err) {
      const { form: formErr, fields } = describeApiError(err);
      const firstFieldErr = Object.values(fields)[0];
      setError(formErr || firstFieldErr || 'Could not send hire request. Please try again.');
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

        <div className="flex items-center gap-3 border-b pb-4 pr-6">
          <Avatar src={worker.picture} name={worker.name} size="md" verified={worker.verified} />
          <div>
            <h3 className="font-bold text-lg text-[#0A0A0A]">Hire {worker.name}</h3>
            <span className="text-xs text-gray-500">
              Outside Marketplace • {worker.category} • {worker.city}
            </span>
          </div>
        </div>

        <div className="bg-[#FFF0E6] border border-[#FF6B00]/25 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#0A0A0A]">
            <ShieldCheck className="w-4 h-4 text-[#FF6B00] flex-shrink-0" />
            <span>Want a fixed price &amp; standby backup?</span>
          </div>
          <Link
            to={`/categories/${findCategory(worker.category)?.value || 'cleaning'}`}
            onClick={onClose}
            className="font-bold text-[#FF6B00]! hover:underline whitespace-nowrap"
          >
            Book Team
          </Link>
        </div>

        {sent ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-lg text-[#0A0A0A]">Hire Request Sent!</h4>
            <p className="text-xs text-gray-500">
              {worker.name} will see your offer of {formatPriceWithUnit(form.rate, form.priceUnit)} and can accept, counter, or decline.
              You can track it under My Requests → Hire Requests.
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
                  Your Offer (PKR)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  placeholder="e.g. 2500"
                  value={form.rate}
                  onChange={(e) => setForm({ ...form, rate: e.target.value })}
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

            {worker.rate > 0 && (
              <p className="text-[11px] text-gray-400 -mt-2">
                {worker.name.split(' ')[0]}&apos;s listed rate is{' '}
                {formatPriceWithUnit(worker.rate, worker.priceUnit)}. You can propose your own price.
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Preferred Start Date (optional)
              </label>
              <input
                type="date"
                min={todayISO()}
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Message for the worker
              </label>
              <textarea
                rows={3}
                placeholder="Describe the work, timings, location..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex items-center justify-between bg-[#FFF0E6] rounded-xl px-4 py-3">
              <span className="text-xs font-semibold text-gray-700">Opening Offer</span>
              <span className="font-bold text-[#FF6B00]">
                {formatPriceWithUnit(form.rate, form.priceUnit)}
              </span>
            </div>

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
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {submitting ? 'Sending...' : 'Send Hire Request'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
