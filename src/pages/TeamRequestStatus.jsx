import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Star,
  Tag,
  XCircle,
} from 'lucide-react';
import PageShell from '../components/PageShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { CategoryChip } from '../components/CategoryChip';
import { StatusPill } from '../components/StatusPill';
import ModalDialog from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';
import { REQUEST_STATUS_LABELS, usePlatform } from '../context/PlatformContext';
import { formatDate, formatPKR, timeAgo } from '../constants/hiring';

const LIFECYCLE_STEPS = [
  { id: 'requested', label: 'Request Submitted' },
  { id: 'assigned', label: 'Worker Assigned' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

function stepIndexFor(status) {
  if (status === 'completed') return 3;
  if (status === 'in_progress') return 2;
  if (status === 'assigned') return 1;
  return 0;
}

export default function TeamRequestStatus() {
  const { id } = useParams();
  const { user } = useAuth();
  const {
    requests,
    decorateRequest,
    handleProFallback,
    cancelServiceRequest,
    acceptOffer,
    payOnline,
    clientConfirmCash,
    disputeCashPayment,
    submitReview,
  } = usePlatform();

  const raw = requests.find((r) => r.id === id);
  const req = raw ? decorateRequest(raw, { viewerRole: 'client', viewerId: user?.id }) : null;

  const [fallbackFare, setFallbackFare] = useState(raw?.agreed_price ? String(raw.agreed_price) : '2000');
  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeNote, setDisputeNote] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  if (!req) {
    return (
      <PageShell width="max-w-3xl">
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-4">
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Service Request Not Found</h1>
          <p className="text-sm text-gray-500">This request does not exist or demo data was reset.</p>
          <Link to="/my-requests">
            <Button variant="primary" className="text-sm py-2.5 px-6 font-semibold">
              Back to My Requests
            </Button>
          </Link>
        </div>
      </PageShell>
    );
  }

  const currentStep = stepIndexFor(req.status);
  const pendingOffers = req.offers.filter((o) => o.status === 'pending');
  const displayPrice = req.agreed_price ?? req.offered_price ?? req.category_fixed_price;
  const canReview = req.status === 'completed' && req.payment?.status === 'paid' && !req.review;

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    submitReview(req.id, user?.id || req.client_id, rating, reviewComment);
    showToast('Thank you! Your review has been saved and worker rating recalculated.');
  };

  return (
    <PageShell width="max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/my-requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500! hover:text-[#FF6B00]! transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Requests
        </Link>
        <span className="text-xs font-mono text-gray-400">Request #{req.id}</span>
      </div>

      {toast && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      {/* Header Banner */}
      <section className="bg-[#0A0A0A] text-white rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryChip variant="orange">{req.category_name}</CategoryChip>
              <StatusPill status={req.tier}>
                {req.tier === 'pro' ? 'PRO TEAM (FIXED)' : 'FREELANCER BIDDING'}
              </StatusPill>
              <StatusPill status={req.status}>
                {REQUEST_STATUS_LABELS[req.status] || req.status}
              </StatusPill>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">{req.description}</h1>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                {req.address} ({req.area}, {req.city})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#FF6B00]" />
                {formatDate(req.scheduled_date)} at {req.scheduled_time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {req.payment_method === 'online' ? (
                  <CreditCard className="w-3.5 h-3.5 text-sky-400" />
                ) : (
                  <Banknote className="w-3.5 h-3.5 text-amber-400" />
                )}
                Payment: {req.payment_method === 'online' ? 'Online' : 'Cash on Completion'}
              </span>
            </div>
          </div>

          <div className="bg-white/10 rounded-2xl px-5 py-3 text-right flex-shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-gray-300">
              {req.agreed_price ? 'Agreed Price' : 'Offered Fare'}
            </div>
            <div className="text-2xl font-extrabold text-[#FF6B00]">{formatPKR(displayPrice)}</div>
          </div>
        </div>

        {/* Live Lifecycle Stepper (FR-8) */}
        {req.status !== 'cancelled' && (
          <div className="grid grid-cols-4 gap-2 pt-2">
            {LIFECYCLE_STEPS.map((step, idx) => {
              const done = idx <= currentStep;
              return (
                <div key={step.id} className="space-y-1.5">
                  <div className={`h-1.5 rounded-full ${done ? 'bg-[#FF6B00]' : 'bg-white/15'}`} />
                  <div className={`text-[11px] font-semibold ${done ? 'text-white' : 'text-gray-400'}`}>
                    {step.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* FR-6 & BR-2: Pro Team Busy Fallback Prompt */}
          {req.status === 'waiting_client_fallback' && (
            <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold text-[#0A0A0A]">
                    All QuickHire Pro Team Workers Are Currently Busy
                  </h2>
                  <p className="text-sm text-gray-700">
                    Per our Team-First policy (BR-2), we never assign an outside freelancer without your explicit consent.
                    Choose how you&apos;d like to proceed:
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-amber-200 space-y-3">
                <label htmlFor="fallback-fare" className="block text-xs font-bold text-[#0A0A0A]">
                  Convert to Top-Rated Freelancer Bidding (InDrive Style) — Set Starting Fare (PKR)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="fallback-fare"
                    type="number"
                    min="100"
                    value={fallbackFare}
                    onChange={(e) => setFallbackFare(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm font-bold"
                  />
                  <Button
                    variant="primary"
                    className="text-xs py-2.5 px-5 font-bold"
                    onClick={() => {
                      handleProFallback(req.id, 'freelancer', fallbackFare);
                      showToast('Converted to Anonymous Freelancer Bidding!');
                    }}
                  >
                    Allow Freelancer Bidding
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  className="text-xs py-2 px-4 font-semibold"
                  onClick={() => {
                    handleProFallback(req.id, 'wait');
                    showToast('Flagged for Dispatcher manual assignment!');
                  }}
                >
                  Wait for Dispatcher Override
                </Button>
                <Button
                  variant="outline"
                  className="text-xs py-2 px-4 font-semibold border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
                  onClick={() => {
                    handleProFallback(req.id, 'cancel');
                    showToast('Request cancelled.');
                  }}
                >
                  Cancel Request
                </Button>
              </div>
            </section>
          )}

          {/* FR-7 & BR-7: Live Anonymous Bid Inbox (Freelancer Tier) */}
          {req.status === 'open_for_bids' && (
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0A0A0A] flex items-center gap-2">
                    <Tag className="w-5 h-5 text-purple-600" />
                    Live Anonymous Bid Inbox ({pendingOffers.length})
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Anti-leakage privacy (BR-7): Worker names &amp; phone numbers stay hidden until you accept an offer. Compare strictly by Fare + ★ Rating.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-purple-50 text-purple-700">
                  <Lock className="w-3 h-3" />
                  Anonymous Mode
                </span>
              </div>

              {pendingOffers.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Clock className="w-8 h-8 text-gray-300 mx-auto" />
                  <h3 className="font-bold text-[#0A0A0A]">Waiting for Freelancer Offers...</h3>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    Your request ({formatPKR(req.offered_price)}) is live for verified <strong>{req.category_name}</strong>{' '}
                    freelancers in <strong>{req.city}</strong>. Open another tab as <strong>Bilal Ahmed (Freelancer)</strong>{' '}
                    to submit a bid and see it appear here live!
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {pendingOffers.map((offer, idx) => (
                    <li
                      key={offer.id}
                      className="border-2 border-gray-100 hover:border-purple-400 rounded-2xl p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                            Anonymous Offer #{idx + 1}
                          </span>
                          <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-600">
                            <Star className="w-4 h-4 fill-current" />
                            {offer.worker_rating > 0 ? offer.worker_rating.toFixed(1) : 'New'}
                            <span className="text-xs font-normal text-gray-400">
                              ({offer.worker_reviews_count} reviews)
                            </span>
                          </span>
                          <span className="text-[11px] text-gray-400">{timeAgo(offer.created_at)}</span>
                        </div>
                        {offer.message && (
                          <p className="text-sm text-gray-600 bg-[#F5F5F5] rounded-xl px-3 py-2">
                            “{offer.message}”
                          </p>
                        )}
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
                        <div className="text-2xl font-extrabold text-[#FF6B00]">
                          {formatPKR(offer.proposed_price)}
                        </div>
                        <Button
                          variant="primary"
                          className="text-xs py-2.5 px-5 font-bold"
                          onClick={() => {
                            acceptOffer(req.id, offer.id);
                            showToast('Offer accepted! Competing bids automatically rejected.');
                          }}
                        >
                          Accept Best Offer
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Contact Shield Card (BR-1) */}
          {req.assigned_worker && (
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#0A0A0A]">Assigned Worker</h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Lock className="w-3 h-3" />
                  Contact Shield Active (No Phone Shared)
                </span>
              </div>

              <div className="flex items-center gap-4">
                <Avatar name={req.assigned_worker.name} size="lg" verified={req.assigned_worker.is_verified} />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-lg text-[#0A0A0A]">{req.assigned_worker.name}</h3>
                    <StatusPill status={req.assigned_worker.worker_type}>
                      {req.assigned_worker.worker_type === 'team' ? 'QUICKHIRE PRO TEAM' : 'VERIFIED FREELANCER'}
                    </StatusPill>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                      <Star className="w-4 h-4 fill-current" />
                      {req.assigned_worker.average_rating > 0
                        ? `${req.assigned_worker.average_rating.toFixed(1)} (${req.assigned_worker.reviews_count} reviews)`
                        : 'New Verified Worker'}
                    </span>
                    <span>{req.assigned_worker.years_of_experience} yrs experience</span>
                    {req.assigned_by_id && (
                      <span className="text-sky-700 font-semibold">
                        Assigned by Dispatcher ({req.assigned_by_id})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-[#FAFBFD] border border-gray-100 rounded-xl p-3 text-xs text-gray-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#FF6B00] flex-shrink-0" />
                For your safety and to prevent off-platform leakage, phone numbers are hidden. All status updates and support escalations happen right inside QuickHire.
              </div>
            </section>
          )}

          {/* FR-11 & BR-9: Single Review Constraint */}
          {canReview && (
            <section className="bg-white rounded-2xl border-2 border-[#FF6B00]/30 shadow-sm p-6 space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0A0A0A]">Rate Your Worker</h2>
                <p className="text-xs text-gray-500">
                  Task completed &amp; payment confirmed. Submit your 1–5 star review (strictly 1 review per booking).
                </p>
              </div>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`${n} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          n <= rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-sm font-bold text-[#0A0A0A] ml-2">{rating} / 5</span>
                </div>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the service went..."
                  className="w-full px-4 py-3 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
                />
                <Button type="submit" variant="primary" className="text-xs py-2.5 px-6 font-bold">
                  Submit Review
                </Button>
              </form>
            </section>
          )}

          {req.review && (
            <section className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Your Verified Review</span>
                <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-600">
                  <Star className="w-4 h-4 fill-current" />
                  {req.review.rating}.0 / 5
                </span>
              </div>
              {req.review.comment && <p className="text-sm text-gray-700">“{req.review.comment}”</p>}
            </section>
          )}
        </div>

        {/* Right Column: Payment, Two-Party Cash Proof & Cancel */}
        <aside className="space-y-6">
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0A0A0A]">Payment &amp; Proof</h2>
              {req.payment ? (
                <StatusPill status={req.payment.status}>{req.payment.status.toUpperCase()}</StatusPill>
              ) : (
                <StatusPill status={req.payment_method}>{req.payment_method.toUpperCase()}</StatusPill>
              )}
            </div>

            <div className="space-y-2 text-sm border-y border-gray-100 py-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-bold capitalize">{req.payment_method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Amount</span>
                <span className="font-extrabold text-[#FF6B00]">{formatPKR(displayPrice)}</span>
              </div>
              {req.payment?.transaction_ref && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Reference</span>
                  <span className="font-mono text-xs">{req.payment.transaction_ref}</span>
                </div>
              )}
            </div>

            {!req.payment ? (
              <p className="text-xs text-gray-500">
                Payment record is automatically generated once the assigned worker marks this task <strong>Completed</strong>.
              </p>
            ) : req.payment.status === 'paid' ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                Payment verified &amp; recorded in Finance Ledger.
              </div>
            ) : req.payment.status === 'disputed' ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Cash Dispute Escalated to Finance Admin
                </div>
                {req.payment.dispute_note && <p>{req.payment.dispute_note}</p>}
              </div>
            ) : req.payment.method === 'online' ? (
              <Button
                variant="primary"
                fullWidth
                className="text-xs py-3 font-bold gap-2"
                onClick={() => {
                  payOnline(req.payment.id, 'Online');
                  showToast('Online payment confirmed!');
                }}
              >
                <CreditCard className="w-4 h-4" />
                Pay {formatPKR(req.payment.amount)} Online
              </Button>
            ) : (
              /* Two-Party Cash Verification (FR-9 & BR-8) */
              <div className="space-y-3">
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F5F5F5]">
                    <span className="text-gray-600">1. Worker Cash Collected</span>
                    <span className={req.payment.worker_cash_confirmed ? 'font-bold text-emerald-700' : 'text-amber-700 font-semibold'}>
                      {req.payment.worker_cash_confirmed ? '✓ Confirmed' : 'Pending'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F5F5F5]">
                    <span className="text-gray-600">2. Client Cash Confirmed</span>
                    <span className={req.payment.client_cash_confirmed ? 'font-bold text-emerald-700' : 'text-amber-700 font-semibold'}>
                      {req.payment.client_cash_confirmed ? '✓ Confirmed' : 'Pending'}
                    </span>
                  </div>
                </div>

                {!req.payment.client_cash_confirmed && (
                  <Button
                    variant="primary"
                    fullWidth
                    className="text-xs py-3 font-bold gap-2"
                    onClick={() => setCashModalOpen(true)}
                  >
                    <Banknote className="w-4 h-4" />
                    Confirm Cash Paid ({formatPKR(req.payment.amount)})
                  </Button>
                )}

                <Button
                  variant="outline"
                  fullWidth
                  className="text-xs py-2 font-semibold border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
                  onClick={() => setDisputeModalOpen(true)}
                >
                  Report Cash Mismatch / Dispute
                </Button>
              </div>
            )}
          </section>

          {['open_for_bids', 'waiting_client_fallback', 'assigned'].includes(req.status) && (
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#0A0A0A]">Need to Cancel?</h3>
              <p className="text-xs text-gray-500">
                You can cancel a request before the worker starts the job.
              </p>
              <Button
                variant="outline"
                fullWidth
                className="text-xs py-2.5 font-semibold border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white gap-1.5"
                onClick={() => {
                  cancelServiceRequest(req.id);
                  showToast('Service request cancelled.');
                }}
              >
                <XCircle className="w-4 h-4" />
                Cancel Request
              </Button>
            </section>
          )}
        </aside>
      </div>

      {/* Cash Verification Modal (FR-9 & BR-8) */}
      <ModalDialog
        open={cashModalOpen}
        onClose={() => setCashModalOpen(false)}
        title="Confirm Cash Handover"
        subtitle="Two-Party Cash Proof (BR-8)"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Please confirm that you handed over exactly{' '}
            <strong className="text-[#0A0A0A]">{formatPKR(req.payment?.amount || displayPrice)}</strong> in cash to{' '}
            <strong className="text-[#0A0A0A]">{req.assigned_worker?.name || 'your worker'}</strong>.
          </p>
          <div className="bg-[#FFF0E6] border border-[#FF6B00]/25 rounded-xl p-3 text-xs text-[#C24E00]">
            Once both you and the worker confirm, the payment flips to <strong>PAID</strong> and automatically records the
            worker&apos;s cash due in the QuickHire Finance Ledger.
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" className="text-xs py-2 px-4" onClick={() => setCashModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="text-xs py-2.5 px-5 font-bold"
              onClick={() => {
                clientConfirmCash(req.payment.id);
                setCashModalOpen(false);
                showToast('Cash handover confirmed! Review is now unlocked if both sides confirmed.');
              }}
            >
              Yes, Confirm Cash Paid
            </Button>
          </div>
        </div>
      </ModalDialog>

      {/* Cash Dispute Modal */}
      <ModalDialog
        open={disputeModalOpen}
        onClose={() => setDisputeModalOpen(false)}
        title="Report Cash Dispute"
        subtitle="Escalates directly to Finance Admin"
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={disputeNote}
            onChange={(e) => setDisputeNote(e.target.value)}
            placeholder="Describe the issue (e.g. amount mismatch, worker did not mark cash collected)..."
            className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="text-xs py-2 px-4" onClick={() => setDisputeModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              className="text-xs py-2.5 px-5 font-bold border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white"
              onClick={() => {
                disputeCashPayment(req.payment.id, disputeNote || 'Client reported cash mismatch.');
                setDisputeModalOpen(false);
                showToast('Dispute flagged for Finance Admin review.');
              }}
            >
              Raise Finance Dispute
            </Button>
          </div>
        </div>
      </ModalDialog>
    </PageShell>
  );
}
