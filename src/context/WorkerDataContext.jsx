import { useMarketplace } from './MarketplaceContext';

// Worker-facing view over the shared marketplace store.
export function useWorkerData() {
  const m = useMarketplace();
  return {
    jobs: m.openJobs,
    jobsStatus: m.jobsStatus,
    refreshJobs: m.refreshJobs,
    dealsStatus: m.dealsStatus,
    refreshDeals: m.refreshDeals,
    applications: m.myApplications,
    schedule: m.mySchedule,
    reviews: m.workerReviews,
    offers: m.receivedOffers,
    pendingOfferCount: m.pendingOfferCount,
    profile: m.myWorkerProfile,
    applyForJob: m.applyToJob,
    respondToOffer: m.respondToOffer,
    sendCounterOffer: m.sendDealCounterOffer,
    acceptDealOffer: m.acceptDealOffer,
    declineDealOffer: m.declineDealOffer,
    cancelDeal: m.cancelActiveDeal,
    setWorkerDuty: m.setWorkerDuty,
    services: m.myServices,
    servicesStatus: m.servicesStatus,
    postService: m.postWorkerService,
    toggleServiceAvailability: m.toggleWorkerServiceAvailability,
    removeService: m.removeWorkerService,
  };
}
