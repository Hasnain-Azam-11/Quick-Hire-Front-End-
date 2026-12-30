import { Info, Users } from 'lucide-react';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useTeam } from '../../context/TeamContext';
import { formatDate, formatPKR } from '../../constants/hiring';

export default function AdminJobs() {
  const { myJobs, openJobs } = useMarketplace();
  const { teamRequests } = useTeam();

  const backendJobs = [...myJobs, ...openJobs].filter(
    (j, i, arr) => arr.findIndex((x) => x.id === j.id) === i
  );
  const escalatedJobs = teamRequests.filter((r) => r.status === 'escalated');

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0A0A0A]">Outside Marketplace Jobs</h1>
        <p className="text-gray-600 mt-1">
          Requests escalated to outside third-party workers plus open backend job posts visible in this session
        </p>
      </div>

      {/* Escalated from QuickHire Team */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-600" />
          Escalated from QuickHire Team ({escalatedJobs.length})
        </h2>

        {escalatedJobs.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-sm text-gray-500">
            No requests have been escalated to outside workers yet.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="visually-hidden">Escalated third-party marketplace jobs</caption>
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th scope="col" className="px-5 py-3 font-semibold">Title</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Client</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-5 py-3 font-semibold">City</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Original Quote</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {escalatedJobs.map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                    <td className="px-5 py-3 font-semibold text-[#0A0A0A] max-w-xs truncate">{r.title}</td>
                    <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{r.clientName}</td>
                    <td className="px-5 py-3"><CategoryChip variant="orange">{r.category}</CategoryChip></td>
                    <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{r.city}</td>
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{formatDate(r.startDate)}</td>
                    <td className="px-5 py-3 font-bold text-[#0A0A0A] whitespace-nowrap">{formatPKR(r.fixedPrice)}</td>
                    <td className="px-5 py-3">
                      <StatusPill status="escalated">OUTSIDE MARKETPLACE</StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Backend JobPosts */}
      <section className="space-y-3 pt-2">
        <h2 className="text-lg font-bold text-[#0A0A0A]">Session Backend Job Posts ({backendJobs.length})</h2>

        <div className="bg-sky-50 border border-sky-200 text-sky-800 rounded-2xl p-4 text-sm flex items-start gap-3">
          <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>
            Backend job posts appear when a real user session is signed in. Once admin authentication is wired to Django,
            this table will list every marketplace job directly.
          </p>
        </div>

        {backendJobs.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
            <p className="text-sm text-gray-500">No session backend jobs loaded right now.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="visually-hidden">Session backend job posts</caption>
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th scope="col" className="px-5 py-3 font-semibold">Title</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-5 py-3 font-semibold">City</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Start</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {backendJobs.map((j) => (
                  <tr key={j.id} className="border-b border-gray-50 last:border-0 hover:bg-[#F5F5F5] transition-colors">
                    <td className="px-5 py-3 font-semibold text-[#0A0A0A] max-w-xs truncate">{j.title}</td>
                    <td className="px-5 py-3"><CategoryChip variant="orange">{j.category}</CategoryChip></td>
                    <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{j.city}</td>
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{formatDate(j.startDate)}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={j.status === 'Open' ? 'active' : j.status === 'Assigned' ? 'pending' : 'completed'}>
                        {j.status.toUpperCase()}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
