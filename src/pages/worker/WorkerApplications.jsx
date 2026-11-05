import { Link } from 'react-router-dom';
import { useWorkerData } from '../../context/WorkerDataContext';
import { StatusPill } from '../../components/StatusPill';
import { CategoryChip } from '../../components/CategoryChip';
import JobsStatusNotice from '../../components/JobsStatusNotice';
import DealNegotiationPanel from '../../components/DealNegotiationPanel';
import { Calendar, MapPin, Clock, FileText, ExternalLink } from 'lucide-react';
import { formatDate, formatPriceWithUnit } from '../../constants/hiring';

export default function WorkerApplications() {
  const { applications, dealsStatus, refreshDeals } = useWorkerData();

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#0A0A0A]">My Applications</h1>
        <p className="text-gray-600 mt-1">
          Track the status of your job applications and negotiate offers with clients
        </p>
      </div>

      <JobsStatusNotice status={dealsStatus} onRetry={refreshDeals} label="applications" />

      {dealsStatus.state !== 'loading' && applications.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-3">
          <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto text-gray-400">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#0A0A0A]">No Applications Yet</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            You haven&apos;t submitted any job applications yet. Head over to Browse Jobs to find open postings.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:border-gray-200 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-bold text-[#0A0A0A]">{app.title}</h2>
                    <StatusPill status={app.dealStatus || app.status}>
                      {(app.dealStatus || app.status).replace('_', ' ').toUpperCase()}
                    </StatusPill>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CategoryChip variant="orange">{app.category}</CategoryChip>
                    <span>• Client: <strong className="text-gray-800">{app.clientName}</strong></span>
                    <span>• Applied on <strong className="text-gray-700">{app.appliedDate}</strong></span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="font-bold text-[#FF6B00] text-lg">
                    {formatPriceWithUnit(app.proposedRate, app.priceUnit)}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {app.agreedPrice != null ? 'Agreed price' : 'Current offer'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#F5F5F5] rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <div>
                    <div className="text-gray-500">Location</div>
                    <div className="font-semibold text-gray-800">{app.city}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <div className="text-gray-500">Duration</div>
                    <div className="font-semibold text-gray-800">{app.duration}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <div className="text-gray-500">Start Date</div>
                    <div className="font-semibold text-gray-800">{formatDate(app.startDate)}</div>
                  </div>
                </div>
              </div>

              {app.deal && <DealNegotiationPanel deal={app.deal} />}

              {app.bookingId && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong>Deal Agreed!</strong> This job is confirmed in your Schedule.
                  </div>
                  <div className="flex items-center gap-3">
                    <Link to={`/bookings/${app.bookingId}`} className="inline-flex items-center gap-1 underline font-semibold">
                      <ExternalLink className="w-3.5 h-3.5" />
                      View Deal Details
                    </Link>
                    <Link to="/worker/schedule" className="underline font-semibold">
                      View Schedule
                    </Link>
                  </div>
                </div>
              )}

              {app.dealStatus === 'declined' && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700">
                  This application was declined. Keep applying for other open postings on the platform!
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
