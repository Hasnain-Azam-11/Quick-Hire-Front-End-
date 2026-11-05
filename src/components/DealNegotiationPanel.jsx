import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  XCircle,
} from 'lucide-react';
import { Button } from './Button';
import { StatusPill } from './StatusPill';
import { useMarketplace } from '../context/MarketplaceContext';
import { describeApiError } from '../api/auth';
import {
  PRICE_UNIT_CHOICES,
  formatPriceWithUnit,
  timeAgo,
} from '../constants/hiring';

const inputClass =
  'w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#FF6B00]';

export default function DealNegotiationPanel({ deal, compact = false, onUpdated }) {
  const {
    sendDealCounterOffer,
    acceptDealOffer,
    declineDealOffer,
    cancelActiveDeal,
    completeActiveDeal,
  } = useMarketplace();

  const [showCounterForm, setShowCounterForm] = useState(false);
  const [counterForm, setCounterForm] = useState({
    price: String(deal?.effectivePrice || ''),
    priceUnit: deal?.effectivePriceUnit || 'day',
    message: '',
  });
  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');

  if (!deal) return null;

  const {
    id: dealId,
    status,
    myRole,
    offers = [],
    pendingOffer,
    agreedPrice,
    priceUnit,
    canAccept,
    canCounter,
    canDecline,
    canCancel,
    canComplete,
    isTerminal,
  } = deal;

  const otherPartyLabel = myRole === 'client' ? 'worker' : 'client';

  const runAction = async (actionKey, fn) => {
    if (busyAction) return;
    setError('');
    setBusyAction(actionKey);
    try {
      const updated = await fn();
      if (actionKey === 'counter') {
        setShowCounterForm(false);
        setCounterForm((prev) => ({ ...prev, message: '' }));
      }
      onUpdated?.(updated);
    } catch (err) {
      const { form, fields } = describeApiError(err);
      const firstFieldError = Object.values(fields)[0];
      setError(form || firstFieldError || 'Could not complete action. Please try again.');
    } finally {
      setBusyAction('');
    }
  };

  const handleCounterSubmit = (e) => {
    e.preventDefault();
    if (!(Number(counterForm.price) > 0)) {
      setError('Enter a valid price greater than 0.');
      return;
    }
    runAction('counter', () =>
      sendDealCounterOffer(dealId, {
        price: counterForm.price,
        priceUnit: counterForm.priceUnit,
        message: counterForm.message,
      })
    );
  };

  return (
    <div className="space-y-4">
      {/* Agreed Price Banner */}
      {agreedPrice != null && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-emerald-800 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            Agreed Deal Price Locked
          </span>
          <span className="font-bold text-emerald-900 text-sm">
            {formatPriceWithUnit(agreedPrice, priceUnit)}
          </span>
        </div>
      )}

      {/* Chronological Offers Timeline */}
      {offers.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>Negotiation &amp; Offer History ({offers.length})</span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {offers.map((offer) => {
              const isMine = myRole && offer.sender === myRole;
              const senderName =
                offer.sender === 'client'
                  ? deal.clientUsername || 'Client'
                  : deal.workerUsername || 'Worker';

              return (
                <div
                  key={offer.id}
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                    offer.status === 'pending'
                      ? 'bg-[#FFF0E6]/60 border-[#FF6B00]/30'
                      : offer.status === 'accepted'
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-gray-50 border-gray-200 opacity-80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                          isMine
                            ? 'bg-[#0A0A0A] text-white'
                            : 'bg-white border border-gray-200 text-gray-700'
                        }`}
                      >
                        {offer.sender} {isMine ? '(You)' : `• ${senderName}`}
                      </span>
                      <span className="font-bold text-[#FF6B00] text-sm">
                        {formatPriceWithUnit(offer.price, offer.priceUnit)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusPill status={offer.status}>{offer.status.toUpperCase()}</StatusPill>
                      {offer.createdAt && (
                        <span className="text-[11px] text-gray-400">{timeAgo(offer.createdAt)}</span>
                      )}
                    </div>
                  </div>

                  {offer.message && (
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      “{offer.message}”
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500 text-red-600 px-3 py-2 rounded-xl text-xs"
        >
          {error}
        </div>
      )}

      {/* Counter-Offer Form */}
      {showCounterForm && canCounter && (
        <form
          onSubmit={handleCounterSubmit}
          className="bg-[#F5F5F5] border border-gray-200 rounded-xl p-4 space-y-3"
        >
          <div className="text-xs font-bold text-[#0A0A0A]">Send a Counter-Offer</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Proposed Price (PKR)
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={counterForm.price}
                onChange={(e) => setCounterForm({ ...counterForm, price: e.target.value })}
                placeholder="e.g. 2000"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Price Unit
              </label>
              <select
                value={counterForm.priceUnit}
                onChange={(e) => setCounterForm({ ...counterForm, priceUnit: e.target.value })}
                className={inputClass}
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
            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
              Message (optional)
            </label>
            <textarea
              rows={2}
              value={counterForm.message}
              onChange={(e) => setCounterForm({ ...counterForm, message: e.target.value })}
              placeholder="Explain your counter-offer or schedule details..."
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              className="text-xs py-1.5 px-3"
              onClick={() => setShowCounterForm(false)}
              disabled={Boolean(busyAction)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="text-xs py-1.5 px-4 font-semibold gap-1.5"
              disabled={Boolean(busyAction)}
            >
              {busyAction === 'counter' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              Send Offer
            </Button>
          </div>
        </form>
      )}

      {/* Action Buttons by Deal State & Role (Section 7 rules) */}
      {!isTerminal && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
          <div className="text-xs text-gray-500">
            {status === 'negotiating' && pendingOffer && pendingOffer.sender === myRole && (
              <span className="inline-flex items-center gap-1.5 text-amber-600 font-medium">
                <Clock className="w-3.5 h-3.5" />
                Waiting for the {otherPartyLabel} to respond to your offer
              </span>
            )}
            {status === 'negotiating' && pendingOffer && pendingOffer.sender !== myRole && (
              <span className="inline-flex items-center gap-1.5 text-[#FF6B00] font-semibold">
                New offer from {otherPartyLabel}:{' '}
                {formatPriceWithUnit(pendingOffer.price, pendingOffer.priceUnit)}
              </span>
            )}
            {(status === 'agreed' || status === 'in_progress') && (
              <span className="text-emerald-700 font-medium">
                Deal is active ({status.replace('_', ' ')})
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canAccept && (
              <Button
                type="button"
                variant="primary"
                className="text-xs py-2 px-4 font-semibold gap-1.5"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('accept', () => acceptDealOffer(dealId))}
              >
                {busyAction === 'accept' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                Accept Offer
              </Button>
            )}

            {canCounter && !showCounterForm && (
              <Button
                type="button"
                variant="outline"
                className="text-xs py-2 px-4 font-semibold gap-1.5"
                disabled={Boolean(busyAction)}
                onClick={() => {
                  setCounterForm({
                    price: String(deal.effectivePrice || ''),
                    priceUnit: deal.effectivePriceUnit || 'day',
                    message: '',
                  });
                  setShowCounterForm(true);
                }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Send Counter-Offer
              </Button>
            )}

            {canComplete && (
              <Button
                type="button"
                variant="primary"
                className="text-xs py-2 px-4 font-semibold gap-1.5"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('complete', () => completeActiveDeal(dealId))}
              >
                {busyAction === 'complete' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                Mark as Completed
              </Button>
            )}

            {canDecline && (
              <Button
                type="button"
                variant="outline"
                className="text-xs py-2 px-4 font-semibold gap-1.5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('decline', () => declineDealOffer(dealId))}
              >
                {busyAction === 'decline' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                Decline
              </Button>
            )}

            {canCancel && (!compact || status !== 'negotiating') && (
              <Button
                type="button"
                variant="ghost"
                className="text-xs py-2 px-3 font-semibold gap-1 text-gray-500 hover:text-[#EF4444]"
                disabled={Boolean(busyAction)}
                onClick={() => runAction('cancel', () => cancelActiveDeal(dealId))}
              >
                {busyAction === 'cancel' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Ban className="w-3.5 h-3.5" />
                )}
                Cancel Deal
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
