import { Link } from 'react-router-dom';
import { ExternalLink, Inbox } from 'lucide-react';
import { useWorkerData } from '../../context/WorkerDataContext';
import { StatusPill } from '../../components/StatusPill';
import { CategoryChip } from '../../components/CategoryChip';
import { Button } from '../../components/Button';
import JobsStatusNotice from '../../components/JobsStatusNotice';
import DealNegotiationPanel from '../../components/DealNegotiationPanel';
import { formatPriceWithUnit, timeAgo } from '../../constants/hiring';

export default function WorkerOffers() {
  const { offers, dealsStatus, refreshDeals } = useWorkerData();

  // Negotiating requests first, newest first within each group.
  const sorted = [...offers].sort((a, b) => {
    const aActive = a.dealStatus === 'negotiating';
    const bActive = b.dealStatus === 'negotiating';
    if (aActive !== bActive) return aActive ? -1 : 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#0A0A0A]">Hire Requests</h1>
        <p className="text-gray-600 mt-1">
          Clients who found your service listing and want to hire you directly
        </p>
      </div>

      <JobsStatusNotice status={dealsStatus} onRetry={refreshDeals} label="hire requests" />

      {dealsStatus.state !== 'loading' && sorted.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-3">
          <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto text-gray-400">
            <Inbox className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#0A0A0A]">No Hire Requests Yet</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Keep your services available and stay On-Duty so clients can find and hire you. You can also apply to open
            jobs in the meantime.
          </p>
          <Link to="/worker/jobs">
            <Button variant="primary" className="text-sm py-2.5 px-6 font-semibold mt-2">Browse Open Jobs</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:border-[#FF6B00] transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-bold text-[#0A0A0A]">{offer.clientName}</h2>
                    <StatusPill status={offer.dealStatus || offer.status}>
                      {(offer.dealStatus || offer.status).replace('_', ' ').toUpperCase()}
                    </StatusPill>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CategoryChip variant="orange">{offer.category}</CategoryChip>
                    <span>• Requested {timeAgo(offer.createdAt)}</span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="font-bold text-[#FF6B00] text-lg">
                    {formatPriceWithUnit(offer.rate, offer.payUnit)}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {offer.deal?.agreedPrice != null ? 'Agreed price' : 'Current offer'}
                  </div>
                </div>
              </div>

              {offer.deal && <DealNegotiationPanel deal={offer.deal} />}

              {offer.bookingId && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong>Booked!</strong> This deal is confirmed in your Schedule.
                  </div>
                  <div className="flex items-center gap-3">
                    <Link to={`/bookings/${offer.bookingId}`} className="inline-flex items-center gap-1 underline font-semibold">
                      <ExternalLink className="w-3.5 h-3.5" />
                      View Deal Details
                    </Link>
                    <Link to="/worker/schedule" className="underline font-semibold">
                      View Schedule
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
