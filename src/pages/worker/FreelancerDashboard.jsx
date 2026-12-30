import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  Briefcase,
  Calendar,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Play,
  Send,
  Star,
  Wallet,
  XCircle,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import { useAuth } from '../../context/AuthContext';
import { COMMISSION_RATE_FREELANCER, REQUEST_STATUS_LABELS, usePlatform } from '../../context/PlatformContext';
import { formatDate, formatPKR, timeAgo } from '../../constants/hiring';

// Track B: Freelancer Dashboard (Task-Based)
// - Live feed of open Freelancer-tier requests matching worker's verified city & category
// - Supports 1-click Accept Fare, Counter-Offer, or Reject/Skip (BR-3, FR-7)
// - Transparent 85% earnings / 15% platform commission preview (BR-4)
export default function FreelancerDashboard() {
  const { user, workerBio } = useAuth();
  const {
    requests,
    offers,
    payments,
    workerDues,
    rejectedByWorker,
    categoryById,
    decorateRequest,
    submitFreelancerOffer,
    rejectOpenRequestAsFreelancer,
    startTask,
    completeTask,
    workerConfirmCash,
    disputeCashPayment,
  } = usePlatform();

  const [tab, setTab] = useState('feed'); // 'feed' | 'tasks' | 'bids'
  const [counterDrafts, setCounterDrafts] = useState({});
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const category = workerBio ? categoryById.get(workerBio.category_id) : null;
  const rejectedIds = useMemo(
    () => new Set(rejectedByWorker?.[workerBio?.id] || []),
    [rejectedByWorker, workerBio?.id]
  );

  // FR-7: Open Freelancer requests matching worker's verified city & category (phone & address hidden)
  const openFeed = useMemo(() => {
    if (!workerBio) return [];
    return requests
      .filter(
        (r) =>
          r.tier === 'freelancer' &&
          r.status === 'open_for_bids' &&
          r.category_id === workerBio.category_id &&
          r.city.toLowerCase() === workerBio.city.toLowerCase() &&
          !rejectedIds.has(r.id)
      )
      .map((r) => decorateRequest(r, { viewerRole: 'worker', viewerId: workerBio.id }));
  }, [requests, workerBio, rejectedIds, decorateRequest]);

  // Tasks where this freelancer was selected/assigned
  const myTasks = useMemo(() => {
    if (!workerBio) return [];
    return requests
      .filter((r) => r.assigned_worker_id === workerBio.id)
      .map((r) => decorateRequest(r, { viewerRole: 'worker', viewerId: workerBio.id }));
  }, [requests, workerBio, decorateRequest]);

  // Bids submitted by this freelancer
  const myBids = useMemo(() => {
    if (!workerBio) return [];
    return offers
      .filter((o) => o.worker_id === workerBio.id)
      .map((o) => {
        const rawReq = requests.find((r) => r.id === o.service_request_id);
        return {
          ...o,
          request: rawReq ? decorateRequest(rawReq, { viewerRole: 'worker', viewerId: workerBio.id }) : null,
        };
      });
  }, [offers, requests, workerBio, decorateRequest]);

  const totalNetEarnings = useMemo(() => {
    if (!workerBio) return 0;
    const myTaskIds = new Set(myTasks.map((t) => t.id));
    return payments
      .filter((p) => myTaskIds.has(p.service_request_id) && p.status === 'paid')
      .reduce((s, p) => s + Number(p.worker_earning || 0), 0);
  }, [payments, myTasks, workerBio]);

  const unpaidCommissionDue = workerDues
    .filter((d) => d.worker_id === workerBio?.id && d.status === 'unpaid')
    .reduce((s, d) => s + Number(d.amount_due || 0), 0);

  const getDraft = (req) =>
    counterDrafts[req.id] || {
      open: false,
      price: String(req.offered_price || 2000),
      message: '',
    };

  const setDraft = (reqId, patch) => {
    setCounterDrafts((prev) => ({
      ...prev,
      [reqId]: { ...(prev[reqId] || { open: true, price: '', message: '' }), ...patch },
    }));
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      {/* Hero */}
      <section className="rounded-3xl bg-[#0A0A0A] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-400">
            <Briefcase className="w-4 h-4" />
            Verified Freelancer Dashboard (InDrive Bidding)
          </span>
          <h1 className="text-3xl font-extrabold">Welcome, {user?.name}</h1>
          <p className="text-sm text-gray-300 max-w-xl">
            Showing open <strong>{category?.name}</strong> requests in <strong>{workerBio?.city}</strong>. Accept
            client fares in 1 click, send counter-offers, or reject freely. You keep <strong>85%</strong> ({COMMISSION_RATE_FREELANCER}% platform commission).
          </p>
        </div>

        <Link to="/worker/finance" className="bg-white/10 hover:bg-white/15 border border-white/15 rounded-2xl p-5 min-w-[230px] transition-colors">
          <div className="text-xs text-gray-400 font-semibold flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-[#FF6B00]" />
            85% Verified Earnings
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">{formatPKR(totalNetEarnings)}</div>
          <div className="text-[11px] text-amber-300 mt-1">
            Unpaid 15% Cash Dues: {formatPKR(unpaidCommissionDue)}
          </div>
        </Link>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Open Feed Requests</div>
          <div className="text-2xl font-extrabold text-purple-700 mt-1">{openFeed.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">My Assigned Tasks</div>
          <div className="text-2xl font-extrabold text-[#0A0A0A] mt-1">{myTasks.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Bids Submitted</div>
          <div className="text-2xl font-extrabold text-[#FF6B00] mt-1">{myBids.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Your Star Rating</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 flex items-center gap-1">
            <Star className="w-5 h-5 fill-current" />
            {workerBio?.average_rating ? workerBio.average_rating.toFixed(1) : 'New'}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'feed', label: `Open City Requests (${openFeed.length})` },
          { id: 'tasks', label: `My Assigned Tasks (${myTasks.length})` },
          { id: 'bids', label: `My Bids History (${myBids.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              tab === t.id ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-[#FF6B00]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OPEN FEED */}
      {tab === 'feed' && (
        <div className="space-y-4">
          {openFeed.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-sm text-gray-500">
              No open Freelancer requests matching <strong>{category?.name}</strong> in <strong>{workerBio?.city}</strong> right now.
            </div>
          ) : (
            openFeed.map((req) => {
              const myExistingOffer = offers.find(
                (o) => o.service_request_id === req.id && o.worker_id === workerBio.id && o.status === 'pending'
              );
              const draft = getDraft(req);
              const clientFare = Number(req.offered_price) || 0;
              const estNet = Math.round(clientFare * 0.85);

              return (
                <div key={req.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryChip variant="orange">{req.category_name}</CategoryChip>
                        <StatusPill status={req.payment_method}>{req.payment_method.toUpperCase()}</StatusPill>
                        <span className="text-xs text-gray-400">Posted {timeAgo(req.created_at)}</span>
                      </div>
                      <h2 className="text-lg font-extrabold text-[#0A0A0A]">{req.description}</h2>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                          {req.area}, {req.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(req.scheduled_date)} · {req.scheduled_time}
                        </span>
                        <span className="inline-flex items-center gap-1 text-gray-400">
                          <Lock className="w-3 h-3" />
                          Street address &amp; phone hidden until selected
                        </span>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-xs text-gray-400">Client&apos;s Offered Fare</div>
                      <div className="text-2xl font-extrabold text-[#FF6B00]">{formatPKR(clientFare)}</div>
                      <div className="text-[11px] font-semibold text-emerald-700">
                        You keep ~{formatPKR(estNet)} (85%)
                      </div>
                    </div>
                  </div>

                  {myExistingOffer ? (
                    <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-purple-800">
                        ✓ Your anonymous offer of <strong>{formatPKR(myExistingOffer.proposed_price)}</strong> is live — waiting for Client selection.
                      </span>
                      <StatusPill status="pending">BID PENDING</StatusPill>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-gray-100 space-y-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          className="text-xs py-2 px-4 font-semibold border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600 gap-1"
                          onClick={() => {
                            rejectOpenRequestAsFreelancer(workerBio.id, req.id);
                            showToast('Request dismissed from your feed.');
                          }}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </Button>

                        <Button
                          variant="outline"
                          className="text-xs py-2 px-4 font-semibold border-purple-400 text-purple-700 hover:bg-purple-50"
                          onClick={() => setDraft(req.id, { open: !draft.open })}
                        >
                          Counter-Offer
                        </Button>

                        <Button
                          variant="primary"
                          className="text-xs py-2.5 px-5 font-bold gap-1.5"
                          onClick={() => {
                            submitFreelancerOffer(req.id, workerBio.id, clientFare, 'Accepted your offered fare.');
                            showToast(`Accepted fare (${formatPKR(clientFare)})! Anonymous bid sent to client.`);
                          }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Accept Fare ({formatPKR(clientFare)})
                        </Button>
                      </div>

                      {draft.open && (
                        <div className="bg-[#FAFBFD] border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-end">
                          <div className="w-full sm:w-40">
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              Your Counter Fare (PKR)
                            </label>
                            <input
                              type="number"
                              min="100"
                              value={draft.price}
                              onChange={(e) => setDraft(req.id, { price: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold"
                            />
                          </div>
                          <div className="flex-1 w-full">
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              Short Message (No phone numbers)
                            </label>
                            <input
                              type="text"
                              value={draft.message}
                              onChange={(e) => setDraft(req.id, { message: e.target.value })}
                              placeholder="e.g. I have all tools ready and can arrive on time."
                              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
                            />
                          </div>
                          <Button
                            variant="primary"
                            className="text-xs py-2.5 px-5 font-bold gap-1.5 flex-shrink-0"
                            onClick={() => {
                              if (!(Number(draft.price) > 0)) return;
                              submitFreelancerOffer(req.id, workerBio.id, Number(draft.price), draft.message);
                              setDraft(req.id, { open: false });
                              showToast(`Anonymous counter-offer (${formatPKR(draft.price)}) sent!`);
                            }}
                          >
                            <Send className="w-3.5 h-3.5" />
                            Send Bid
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: MY ASSIGNED TASKS */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          {myTasks.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-sm text-gray-500">
              No assigned tasks yet. Submit bids on open requests — once a client selects your offer, the task appears here.
            </div>
          ) : (
            myTasks.map((task) => {
              const fare = Number(task.agreed_price || 0);
              const comm = Math.round(fare * 0.15);
              const net = fare - comm;

              return (
                <div key={task.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryChip variant="orange">{task.category_name}</CategoryChip>
                        <StatusPill status={task.status}>{REQUEST_STATUS_LABELS[task.status]}</StatusPill>
                        <StatusPill status={task.payment_method}>{task.payment_method.toUpperCase()}</StatusPill>
                      </div>
                      <h2 className="text-lg font-extrabold text-[#0A0A0A]">{task.description}</h2>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A0A0A]">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                          {task.address}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(task.scheduled_date)} · {task.scheduled_time}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <Lock className="w-3 h-3" />
                          Client: {task.client_name} (Phone Masked)
                        </span>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-xl font-extrabold text-[#FF6B00]">{formatPKR(fare)}</div>
                      <div className="text-[11px] font-semibold text-emerald-700">Your 85%: {formatPKR(net)}</div>
                      <div className="text-[11px] text-gray-400">15% Commission: {formatPKR(comm)}</div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex flex-wrap justify-end gap-2">
                    {task.status === 'assigned' && (
                      <Button
                        variant="primary"
                        className="text-xs py-2.5 px-5 font-bold gap-1.5"
                        onClick={() => {
                          startTask(task.id);
                          showToast('Task started (In Progress).');
                        }}
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start Task
                      </Button>
                    )}

                    {task.status === 'in_progress' && (
                      <Button
                        variant="primary"
                        className="text-xs py-2.5 px-5 font-bold gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => {
                          completeTask(task.id);
                          showToast('Task completed! Payment record generated.');
                        }}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Completed
                      </Button>
                    )}

                    {task.status === 'completed' && task.payment?.method === 'cash' && (
                      <>
                        {task.payment.status === 'paid' ? (
                          <StatusPill status="paid">Cash Confirmed · 15% Commission Due Logged</StatusPill>
                        ) : task.payment.status === 'disputed' ? (
                          <StatusPill status="disputed">Cash Disputed (Finance Reviewing)</StatusPill>
                        ) : task.payment.worker_cash_confirmed ? (
                          <StatusPill status="pending">You Marked Cash Collected · Waiting Client</StatusPill>
                        ) : (
                          <>
                            <Button
                              variant="primary"
                              className="text-xs py-2.5 px-5 font-bold gap-1.5"
                              onClick={() => {
                                workerConfirmCash(task.payment.id);
                                showToast(`Cash collected! 15% commission (${formatPKR(comm)}) logged once client confirms.`);
                              }}
                            >
                              <Banknote className="w-4 h-4" />
                              Mark Cash Collected ({formatPKR(fare)})
                            </Button>
                            <Button
                              variant="outline"
                              className="text-xs py-2 px-3 border-[#EF4444] text-[#EF4444]"
                              onClick={() => {
                                disputeCashPayment(task.payment.id, 'Freelancer reported cash handover mismatch.');
                                showToast('Dispute escalated to Finance Admin.');
                              }}
                            >
                              Dispute
                            </Button>
                          </>
                        )}
                      </>
                    )}

                    {task.status === 'completed' && task.payment?.method === 'online' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-50 px-3 py-1.5 rounded-full">
                        <CreditCard className="w-3.5 h-3.5" />
                        Online Payment ({task.payment.status.toUpperCase()}) — 85% Credited to Payouts
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: MY BIDS HISTORY */}
      {tab === 'bids' && (
        <div className="space-y-3">
          {myBids.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-sm text-gray-500">
              You haven&apos;t submitted any bids yet.
            </div>
          ) : (
            myBids.map((bid) => (
              <div key={bid.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusPill status={bid.status}>{bid.status.toUpperCase()}</StatusPill>
                    <span className="text-xs text-gray-400">{timeAgo(bid.created_at)}</span>
                  </div>
                  <div className="font-bold text-[#0A0A0A]">{bid.request?.description || bid.service_request_id}</div>
                  {bid.message && <div className="text-xs text-gray-500">“{bid.message}”</div>}
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#FF6B00]">{formatPKR(bid.proposed_price)}</div>
                  <div className="text-[11px] text-gray-400">Your Bid</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
