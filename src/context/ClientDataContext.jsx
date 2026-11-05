import { useMarketplace } from './MarketplaceContext';

// Client-facing view over the shared marketplace store.
export function useClientData() {
  const m = useMarketplace();
  return {
    clientJobs: m.myJobs,
    jobsStatus: m.jobsStatus,
    refreshJobs: m.refreshJobs,
    workers: m.listedWorkers,
    workersStatus: m.workersStatus,
    refreshWorkers: m.refreshWorkers,
    dealsStatus: m.dealsStatus,
    refreshDeals: m.refreshDeals,
    clientReviews: m.clientReviews,
    sentOffers: m.sentOffers,
    postJob: m.createJob,
    patchJob: m.patchJob,
    removeJob: m.removeJob,
    acceptApplicant: m.acceptApplicant,
    sendOffer: m.createOffer,
    sendCounterOffer: m.sendDealCounterOffer,
    acceptDealOffer: m.acceptDealOffer,
    declineDealOffer: m.declineDealOffer,
    cancelDeal: m.cancelActiveDeal,
    completeDeal: m.completeActiveDeal,
    addReview: m.addReview,
  };
}
