import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { describeApiError } from '../api/auth';
import { deleteJob, fetchJobs, jobFromApi, postJob, updateJob } from '../api/jobs';
import {
  createWorkerService,
  deleteWorkerService,
  fetchMyWorkerServices,
  fetchWorkerListing,
  patchWorkerService,
} from '../api/worker';
import {
  acceptDeal,
  cancelDeal,
  completeDeal,
  createDeal,
  dealFromApi,
  declineDeal,
  fetchDeal,
  fetchDeals,
  sendCounterOffer,
} from '../api/hiring';
import { fromBackendCategory } from '../api/categories';
import {
  categoryLabel,
  formatDate,
  formatDuration,
  formatPriceWithUnit,
  priceUnitLabel,
  timeAgo,
  toBackendPriceUnit,
} from '../constants/hiring';

// Single shared store for everything clients and workers exchange.
// Entities are flat and reference each other by id (clientId, workerId, jobId),
// and the actions below are named after the REST resources they will become
// once the Django REST Framework backend exists.
const MarketplaceContext = createContext(null);

const STORAGE_KEY = 'quickhire_market_v1';
// Jobs live on the backend. Everything else here is still local mock data.
const COLLECTIONS = ['workers', 'applications', 'offers', 'bookings', 'reviews'];

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ===== Seed data =====
const ratesFromDay = (day) => ({ day, week: day * 6, month: day * 24 });

function buildSeed() {
  const worker = (id, name, category, subcategories, skills, city, experience, rating, reviewsCount, verified, day, extra = {}) => ({
    id,
    userId: id,
    name,
    category,
    subcategories,
    skills,
    bio: `${name} is a ${experience}-year ${category.toLowerCase()} professional serving clients across ${city}. Reliable, punctual and background checked.`,
    city,
    experience,
    rating,
    reviewsCount,
    verified,
    rates: ratesFromDay(day),
    isOnDuty: true,
    completedJobs: reviewsCount,
    earningsThisWeek: 0,
    cnicFileName: '',
    ...extra,
  });

  const workers = [
    worker('demo-worker', 'Fatima Ahmed', 'Caregiving', ['Full-time Nanny', 'Newborn Care'], ['Toddler Care', 'CPR Certified', 'Meal Prep'], 'Karachi', 3, 4.9, 24, true, 2000, {
      bio: 'Dedicated childcare & house help specialist with over 3 years of experience serving families in Karachi.',
      earningsThisWeek: 18500,
    }),
    worker('seed-w2', 'Ayesha Khan', 'Caregiving', ['Newborn Care', 'Hourly Babysitting'], ['Newborn Care', 'First Aid', 'Early Learning'], 'Islamabad', 5, 5.0, 38, true, 2400),
    worker('seed-w3', 'Ali Hassan', 'Event Staffing', ['Ushers', 'Setup Crew'], ['Guest Coordination', 'Valet Service', 'Setup'], 'Lahore', 4, 4.8, 19, true, 2200),
    worker('seed-w4', 'Muhammad Raza', 'Handyman', ['Painter', 'Carpenter'], ['Fixture Replacement', 'Painting', 'Carpentry'], 'Karachi', 6, 4.7, 42, false, 2800),
    worker('seed-w5', 'Tariq Mehmood', 'Driving', ['Personal Driver', 'Long Route Driving', 'Airport Transfers'], ['City Navigation', 'Automatic & Manual', 'Clean CNIC'], 'Lahore', 8, 4.9, 51, true, 2600),
    worker('seed-w6', 'Sadia Bibi', 'Cooking', ['Daily Home Cook'], ['Kitchen Deep Cleaning', 'Meal Prep', 'Home Cooking'], 'Islamabad', 4, 4.9, 29, true, 1800),
    worker('seed-w7', 'Bilal Ahmed', 'Handyman', ['Electrician', 'AC Repair'], ['Wiring', 'AC Servicing', 'Fixture Replacement'], 'Karachi', 7, 4.6, 33, true, 3000),
    worker('seed-w8', 'Nadia Iqbal', 'Tutoring', ['School Subjects', 'Quran Tutoring'], ['Primary Maths', 'English', 'Tajweed'], 'Lahore', 5, 4.9, 27, true, 1800),
    worker('seed-w9', 'Rashid Ali', 'Security', ['Guard Services', 'Night Watch'], ['Gate Security', 'Patrolling', 'Access Control'], 'Islamabad', 9, 4.7, 22, true, 2000),
    worker('seed-w12', 'Rukhsana Bibi', 'Caregiving', ['Elderly Companionship', 'Elderly Home Attendant', 'Medical Assistance'], ['Elder Care', 'Medication Reminders', 'Mobility Support'], 'Lahore', 8, 4.9, 44, true, 2200),
    worker('seed-w11', 'Farzana Noor', 'Cleaning', ['House Cleaning', 'Deep Cleaning'], ['Kitchen & Bathroom', 'Laundry', 'Sofa Cleaning'], 'Lahore', 5, 4.8, 31, true, 1800),
    worker('seed-w10', 'Hina Sheikh', 'Beauty', ['Salon at Home', 'Bridal Makeup'], ['Makeup', 'Hair Styling', 'Facials'], 'Karachi', 6, 4.8, 36, true, 3500),
  ];

  const review = (id, o) => ({ clientId: null, workerId: null, ...o, id });
  const reviews = [
    review('r-301', { workerId: 'demo-worker', workerName: 'Fatima Ahmed', clientId: 'seed-c1', clientName: 'Sadia Malik', jobTitle: 'Childcare & House Support', rating: 5, date: '2026-04-28', comment: 'Fatima was incredible with our two toddlers! Punctual, extremely gentle, and responsible. Highly recommended!' }),
    review('r-302', { workerId: 'demo-worker', workerName: 'Fatima Ahmed', clientId: 'seed-c2', clientName: 'Usman Farooq', jobTitle: 'Birthday Party Event Assistant', rating: 5, date: '2026-04-15', comment: 'Managed 10+ kids smoothly at our party. Kept them engaged with games and ensured complete safety.' }),
    review('r-303', { workerId: 'demo-worker', workerName: 'Fatima Ahmed', clientId: 'seed-c3', clientName: 'Ayesha Khan', jobTitle: 'Weekend Babysitting', rating: 4, date: '2026-03-30', comment: 'Very pleasant and trustworthy. Will definitely hire again.' }),
    review('r-401', { workerId: 'seed-w6', workerName: 'Sadia Bibi', clientId: 'demo-client', clientName: 'Ali Raza', jobTitle: 'Daily House Help & Deep Kitchen Clean', rating: 5, date: '2026-04-28', comment: 'Sadia was incredibly thorough and polite! Kept everything sparkling clean and completed all tasks efficiently.' }),
    review('r-402', { workerId: 'seed-w3', workerName: 'Ali Hassan', clientId: 'demo-client', clientName: 'Ali Raza', jobTitle: 'Corporate Dinner Event Assistance', rating: 5, date: '2026-04-10', comment: 'Great attitude, handled guest arrivals smoothly without any supervision needed.' }),
  ];

  return {
    workers,
    applications: [],
    offers: [],
    bookings: [],
    reviews,
    jobState: {},
    services: [],
    notifications: [],
    conversations: [],
    messages: [],
  };
}

function loadDb() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && COLLECTIONS.every((key) => Array.isArray(saved[key]))) {
      // Childcare and Elder Care were merged into Caregiving: move data saved under the old names.
      return {
        jobState: {},
        services: [],
        notifications: [],
        conversations: [],
        messages: [],
        ...saved,
        workers: saved.workers.map((w) => ({ ...w, category: fromBackendCategory(w.category) })),
      };
    }
  } catch (e) {
    console.error('Error loading marketplace data from localStorage:', e);
  }
  return buildSeed();
}

const blankProfile = (userId) => ({
  id: userId,
  userId,
  name: '',
  category: '',
  subcategories: [],
  skills: [],
  bio: '',
  city: '',
  experience: 0,
  rates: {},
  isOnDuty: true,
  verified: false,
  verificationNote: '',
  rating: 5,
  reviewsCount: 0,
  completedJobs: 0,
  earningsThisWeek: 0,
  cnicFileName: '',
});

function bookingFrom(fields) {
  return {
    id: uid('b'),
    jobId: null,
    offerId: null,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    paymentStatus: 'unpaid', // 'unpaid' | 'paid'
    paymentMethod: null,
    transactionId: null,
    paidAt: null,
    ...fields,
  };
}

export function MarketplaceProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const [db, setDb] = useState(loadDb);
  const [apiJobs, setApiJobs] = useState([]);
  const [jobsStatus, setJobsStatus] = useState({ state: 'loading', error: '' });
  const [publicWorkers, setPublicWorkers] = useState([]);
  const [workersStatus, setWorkersStatus] = useState({ state: 'loading', error: '' });
  const [apiServices, setApiServices] = useState([]);
  const [servicesStatus, setServicesStatus] = useState({ state: 'loading', error: '' });
  const [apiDeals, setApiDeals] = useState([]);
  const [dealsStatus, setDealsStatus] = useState({ state: 'loading', error: '' });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Error saving marketplace data to localStorage:', e);
    }
  }, [db]);

  const meId = user?.id ?? null;
  const clientProfileId = user?.clientProfileId ?? null;
  const workerBioId = user?.workerBioId ?? null;

  // Every job on the backend (GET /Client/jobs/). Loaded when someone signs in; `refreshJobs` retries.
  const loadJobs = useCallback(async (params = {}) => {
    setJobsStatus({ state: 'loading', error: '' });
    try {
      setApiJobs(await fetchJobs(params));
      setJobsStatus({ state: 'ready', error: '' });
    } catch (err) {
      setJobsStatus({ state: 'error', error: describeApiError(err).form });
    }
  }, []);

  useEffect(() => {
    if (!meId) return undefined;
    let cancelled = false;
    fetchJobs()
      .then((list) => {
        if (cancelled) return;
        setApiJobs(list);
        setJobsStatus({ state: 'ready', error: '' });
      })
      .catch((err) => {
        if (!cancelled) setJobsStatus({ state: 'error', error: describeApiError(err).form });
      });
    return () => {
      cancelled = true;
    };
  }, [meId]);

  // Every deal on the backend involving the logged-in user (GET /hiring/deals/).
  const loadDeals = useCallback(async (params = {}) => {
    setDealsStatus({ state: 'loading', error: '' });
    try {
      setApiDeals(await fetchDeals(params));
      setDealsStatus({ state: 'ready', error: '' });
    } catch (err) {
      setDealsStatus({ state: 'error', error: describeApiError(err).form });
    }
  }, []);

  useEffect(() => {
    if (!meId) return undefined;
    let cancelled = false;
    fetchDeals()
      .then((list) => {
        if (cancelled) return;
        setApiDeals(list);
        setDealsStatus({ state: 'ready', error: '' });
      })
      .catch((err) => {
        if (!cancelled) setDealsStatus({ state: 'error', error: describeApiError(err).form });
      });
    return () => {
      cancelled = true;
    };
  }, [meId]);

  const upsertApiDeal = useCallback((dealObj) => {
    if (!dealObj || dealObj.id == null) return;
    setApiDeals((prev) => {
      const exists = prev.some((d) => d.id === dealObj.id);
      return exists ? prev.map((d) => (d.id === dealObj.id ? dealObj : d)) : [dealObj, ...prev];
    });
  }, []);

  const refreshDeal = useCallback(
    async (dealId) => {
      const data = await fetchDeal(dealId);
      upsertApiDeal(data);
      return data;
    },
    [upsertApiDeal]
  );

  // Public workers listing (GET /worker/browseworkers/), task 9 - no auth needed, loads for guests too.
  const loadPublicWorkers = useCallback(async (params = {}) => {
    setWorkersStatus({ state: 'loading', error: '' });
    try {
      setPublicWorkers(await fetchWorkerListing(params));
      setWorkersStatus({ state: 'ready', error: '' });
    } catch (err) {
      setWorkersStatus({ state: 'error', error: describeApiError(err).form });
    }
  }, []);

  // Loads once on mount (public endpoint, works for guests too); `refreshWorkers` retries on demand.
  useEffect(() => {
    let cancelled = false;
    fetchWorkerListing()
      .then((list) => {
        if (cancelled) return;
        setPublicWorkers(list);
        setWorkersStatus({ state: 'ready', error: '' });
      })
      .catch((err) => {
        if (!cancelled) setWorkersStatus({ state: 'error', error: describeApiError(err).form });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // The signed-in worker's own services (GET /worker/workerService/, filtered client-side since
  // the backend has no "mine" filter on this endpoint).
  useEffect(() => {
    if (!workerBioId) return undefined;
    let cancelled = false;
    fetchMyWorkerServices(workerBioId)
      .then((list) => {
        if (cancelled) return;
        setApiServices(list.map((s) => ({ ...s, category: fromBackendCategory(s.category) })));
        setServicesStatus({ state: 'ready', error: '' });
      })
      .catch((err) => {
        if (!cancelled) setServicesStatus({ state: 'error', error: describeApiError(err).form });
      });
    return () => {
      cancelled = true;
    };
  }, [workerBioId]);

  const viewer = useMemo(
    () => ({
      id: user?.id ?? null,
      username: user?.username ?? null,
      name: user?.name ?? '',
      clientProfileId,
      workerBioId,
    }),
    [user?.id, user?.username, user?.name, clientProfileId, workerBioId]
  );

  // Backend deals mapped with role and action permission flags.
  const deals = useMemo(() => {
    if (!user) return [];
    return apiDeals.map((raw) => dealFromApi(raw, viewer));
  }, [apiDeals, user, viewer]);

  // Backend jobs in the shape the pages use, plus local-only state (reviewed).
  const jobs = useMemo(() => {
    if (!user) return [];
    return apiJobs.map((api) => {
      const job = jobFromApi(api, viewer);
      const local = db.jobState[job.id];
      return local ? { ...job, ...local } : job;
    });
  }, [apiJobs, user, viewer, db.jobState]);

  // ===== Actions =====
  const upsertWorkerProfile = (userId, data) => {
    setDb((prev) => {
      const existing = prev.workers.find((w) => w.id === userId);
      const merged = { ...(existing || blankProfile(userId)), ...data, id: userId, userId };
      if (data.rates) merged.rates = { ...(existing?.rates || {}), ...data.rates };
      if (data.category) merged.category = categoryLabel(data.category);
      if (data.subcategories && !data.skills) merged.skills = data.subcategories;
      return {
        ...prev,
        workers: existing ? prev.workers.map((w) => (w.id === userId ? merged : w)) : [...prev.workers, merged],
      };
    });
  };

  const setWorkerDuty = async (userId, isOnDuty) => {
    upsertWorkerProfile(userId, { isOnDuty });
    if (apiServices.length > 0) {
      try {
        await Promise.all(
          apiServices.map((s) => patchWorkerService(s.id, { is_available: isOnDuty }))
        );
        setApiServices((prev) => prev.map((s) => ({ ...s, is_available: isOnDuty })));
        loadPublicWorkers();
      } catch {
        // Keep local toggle even if patching one service fails.
      }
    }
  };

  // Drops a notification in front of `userId`. Used internally by the actions below whenever
  // something happens that the other side should hear about.
  const pushNotification = (userId, notif) => {
    if (!userId) return;
    setDb((prev) => ({
      ...prev,
      notifications: [
        { id: uid('notif'), userId, isRead: false, createdAt: new Date().toISOString(), ...notif },
        ...prev.notifications,
      ],
    }));
  };

  // Admin action: approve or send back a worker's verification. `note` is only shown to the worker
  // when sending back for changes.
  const setWorkerVerification = (workerId, verified, note = '') => {
    upsertWorkerProfile(workerId, { verified, verificationNote: verified ? '' : note });
    pushNotification(workerId, {
      type: 'verification',
      title: verified ? 'Your profile is verified' : 'Verification needs changes',
      body: verified
        ? 'Clients can now see your Verified badge on your profile.'
        : note || 'Please review your CNIC and profile details, then submit again.',
      link: '/worker/settings',
    });
  };

  // POST /Client/jobs/. Rejects with the axios error so the form can show the server's messages.
  const createJob = async (data) => {
    const created = await postJob(data);
    setApiJobs((prev) => [created, ...prev]);
    if (created.client != null && created.client !== clientProfileId) {
      updateProfile({ clientProfileId: created.client });
    }
    return created;
  };

  // PATCH /Client/jobs/<id>/ (owner only)
  const patchJob = async (jobId, fields) => {
    const updated = await updateJob(jobId, fields);
    setApiJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
    return updated;
  };

  // DELETE /Client/jobs/<id>/ (owner only)
  const removeJob = async (jobId) => {
    await deleteJob(jobId);
    setApiJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  // POST /worker/workerService/, then add it to the real list
  const postWorkerService = async (form) => {
    const created = await createWorkerService(form);
    const service = { ...created, category: fromBackendCategory(created.category) };
    setApiServices((prev) => [service, ...prev]);
    loadPublicWorkers();
    return created;
  };

  // PATCH /worker/workerService/<id>/
  const toggleWorkerServiceAvailability = async (serviceId, isAvailable) => {
    const updated = await patchWorkerService(serviceId, { is_available: isAvailable });
    setApiServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...updated, category: fromBackendCategory(updated.category) } : s))
    );
    loadPublicWorkers();
    return updated;
  };

  // DELETE /worker/workerService/<id>/
  const removeWorkerService = async (serviceId) => {
    await deleteWorkerService(serviceId);
    setApiServices((prev) => prev.filter((s) => s.id !== serviceId));
    loadPublicWorkers();
  };

  // Path A: Worker applies to a Client's JobPost -> POST /hiring/deals/ { job_post, price, price_unit, message }
  const applyToJob = async (jobId, offerInput = {}) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!user) return null;

    const defaultRate =
      Number(offerInput.price ?? offerInput.rate) ||
      Number(apiServices[0]?.rate) ||
      Number(db.workers.find((w) => w.id === meId)?.rates?.day) ||
      2000;
    const priceUnit = toBackendPriceUnit(
      offerInput.priceUnit || offerInput.price_unit || target?.durationUnit || target?.durationType || 'day'
    );
    const message = offerInput.message ?? offerInput.note ?? '';

    const created = await createDeal({
      jobPost: jobId,
      price: defaultRate,
      priceUnit,
      message,
    });
    upsertApiDeal(created);
    return dealFromApi(created, viewer);
  };

  // Path B: Client requests a Worker's WorkerService -> POST /hiring/deals/ { worker_service, price, price_unit, message }
  const createOffer = async (workerServiceId, data = {}) => {
    if (!user) return null;
    const price = Number(data.price ?? data.rate) || 0;
    const priceUnit = toBackendPriceUnit(data.priceUnit || data.price_unit || data.durationType || 'day');
    const parts = [];
    if (data.durationType && data.durationCount) {
      parts.push(`Duration: ${formatDuration(data.durationType, data.durationCount)}`);
    }
    if (data.startDate) {
      parts.push(`Start date: ${data.startDate}`);
    }
    if (data.note?.trim()) {
      parts.push(data.note.trim());
    }
    const message = data.message !== undefined ? data.message : parts.join(' • ');

    const created = await createDeal({
      workerService: workerServiceId,
      price,
      priceUnit,
      message,
    });
    upsertApiDeal(created);
    return dealFromApi(created, viewer);
  };

  // POST /hiring/deals/<id>/offers/ — Send a counter-offer
  const sendDealCounterOffer = async (dealId, { price, priceUnit, message = '' }) => {
    await sendCounterOffer(dealId, { price, priceUnit, message });
    const updated = await fetchDeal(dealId);
    upsertApiDeal(updated);
    return dealFromApi(updated, viewer);
  };

  // POST /hiring/deals/<id>/accept/ — Accept the pending offer on a deal
  const acceptDealOffer = async (dealId) => {
    const updated = await acceptDeal(dealId);
    upsertApiDeal(updated);
    if (updated.job_post != null) {
      setApiJobs((prev) =>
        prev.map((j) => (j.id === updated.job_post ? { ...j, status: 'assigned' } : j))
      );
    }
    return dealFromApi(updated, viewer);
  };

  // POST /hiring/deals/<id>/decline/ — Decline deal (while negotiating)
  const declineDealOffer = async (dealId) => {
    const updated = await declineDeal(dealId);
    upsertApiDeal(updated);
    return dealFromApi(updated, viewer);
  };

  // POST /hiring/deals/<id>/cancel/ — Cancel deal (reopens assigned JobPost automatically on backend)
  const cancelActiveDeal = async (dealId) => {
    const updated = await cancelDeal(dealId);
    upsertApiDeal(updated);
    if (updated.job_post != null) {
      loadJobs();
    }
    return dealFromApi(updated, viewer);
  };

  // POST /hiring/deals/<id>/complete/ — Complete deal (client only; marks assigned JobPost completed)
  const completeActiveDeal = async (dealId) => {
    const updated = await completeDeal(dealId);
    upsertApiDeal(updated);
    if (updated.job_post != null) {
      setApiJobs((prev) =>
        prev.map((j) => (j.id === updated.job_post ? { ...j, status: 'completed' } : j))
      );
    }
    return dealFromApi(updated, viewer);
  };

  // Backwards-compatible wrappers for existing components
  const acceptApplicant = async (_jobId, dealId) => acceptDealOffer(dealId);

  const respondToOffer = async (dealId, decision) => {
    if (decision === 'accepted') return acceptDealOffer(dealId);
    return declineDealOffer(dealId);
  };

  const addReview = (data) => {
    if (!user) return;
    const rating = Number(data.rating) || 5;
    setDb((prev) => {
      const reviewed =
        prev.workers.find((w) => w.id === data.workerId) ||
        prev.workers.find((w) => w.name.toLowerCase() === String(data.workerName || '').trim().toLowerCase());

      const newReview = {
        id: uid('r'),
        clientId: user.id,
        clientName: user.name,
        workerId: reviewed?.id ?? data.workerId ?? null,
        workerName: data.workerName || reviewed?.name || 'Worker',
        jobTitle: data.jobTitle || 'Service Contract',
        rating,
        date: new Date().toISOString(),
        comment: data.comment,
      };

      return {
        ...prev,
        reviews: [newReview, ...prev.reviews],
        jobState: data.jobId
          ? { ...prev.jobState, [data.jobId]: { ...prev.jobState[data.jobId], hasReview: true } }
          : prev.jobState,
        workers: reviewed
          ? prev.workers.map((w) => {
              if (w.id !== reviewed.id) return w;
              const count = w.reviewsCount + 1;
              const avg = Math.round(((w.rating * w.reviewsCount + rating) / count) * 10) / 10;
              return { ...w, reviewsCount: count, rating: avg };
            })
          : prev.workers,
        notifications: reviewed
          ? [
              {
                id: uid('notif'),
                userId: reviewed.id,
                type: 'review',
                title: `New ${rating}-star review from ${user.name}`,
                body: data.comment ? `"${data.comment.slice(0, 100)}${data.comment.length > 100 ? '…' : ''}"` : '',
                link: `/worker-profile/${reviewed.id}`,
                isRead: false,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      };
    });
  };

  // ===== Messaging (mock: no backend yet — see the Messages page for the shape a real one needs) =====
  const startConversation = (otherUserId, otherUserName) => {
    if (!user || !otherUserId || otherUserId === meId) return null;
    const existing = db.conversations.find(
      (c) => c.participantIds.includes(meId) && c.participantIds.includes(otherUserId)
    );
    if (existing) return existing.id;

    const conversation = {
      id: uid('conv'),
      participantIds: [meId, otherUserId],
      participantNames: { [meId]: user.name, [otherUserId]: otherUserName || 'User' },
      lastMessageAt: new Date().toISOString(),
      lastMessageText: '',
    };
    setDb((prev) => ({ ...prev, conversations: [conversation, ...prev.conversations] }));
    return conversation.id;
  };

  const sendMessage = (conversationId, text) => {
    const trimmed = text.trim();
    if (!user || !trimmed) return;

    setDb((prev) => {
      const conversation = prev.conversations.find((c) => c.id === conversationId);
      if (!conversation) return prev;

      const message = {
        id: uid('msg'),
        conversationId,
        senderId: meId,
        senderName: user.name,
        text: trimmed,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      const otherId = conversation.participantIds.find((id) => id !== meId);

      return {
        ...prev,
        messages: [...prev.messages, message],
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, lastMessageAt: message.createdAt, lastMessageText: trimmed } : c
        ),
        notifications: otherId
          ? [
              {
                id: uid('notif'),
                userId: otherId,
                type: 'message',
                title: `New message from ${user.name}`,
                body: trimmed.slice(0, 100),
                link: `/messages/${conversationId}`,
                isRead: false,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      };
    });
  };

  const markConversationRead = (conversationId) => {
    setDb((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.conversationId === conversationId && m.senderId !== meId ? { ...m, isRead: true } : m
      ),
    }));
  };

  // ===== Payments (stores payment receipt for a booking/deal id in localStorage) =====
  const payForBooking = (bookingId, method) => {
    const key = String(bookingId);
    const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}`;
    const paidAt = new Date().toISOString();

    setDb((prev) => {
      const existing = prev.bookings.find((b) => String(b.id) === key);
      if (existing && existing.paymentStatus === 'paid') return prev;

      const updatedBookings = existing
        ? prev.bookings.map((b) =>
            String(b.id) === key ? { ...b, paymentStatus: 'paid', paymentMethod: method, transactionId, paidAt } : b
          )
        : [
            bookingFrom({
              id: key,
              paymentStatus: 'paid',
              paymentMethod: method,
              transactionId,
              paidAt,
            }),
            ...prev.bookings,
          ];

      return {
        ...prev,
        bookings: updatedBookings,
      };
    });
  };

  const markNotificationRead = (id) =>
    setDb((prev) => ({ ...prev, notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)) }));

  const markAllNotificationsRead = () =>
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === meId ? { ...n, isRead: true } : n)),
    }));

  // ===== Derived views =====
  const views = useMemo(() => {
    const workerById = new Map(db.workers.map((w) => [w.id, w]));
    const publicWorkerByServiceId = new Map(publicWorkers.map((w) => [w.id, w]));
    const publicWorkerByBioId = new Map(publicWorkers.map((w) => [w.workerBioId, w]));
    const jobById = new Map(jobs.map((j) => [j.id, j]));
    const localBookingById = new Map(db.bookings.map((b) => [String(b.id), b]));
    const jobDuration = (j) => (j.durationType ? formatDuration(j.durationType, j.durationCount) : j.durationText);

    const dealApplicantView = (d) => {
      const pub = publicWorkerByBioId.get(d.worker);
      return {
        id: d.id,
        deal: d,
        workerId: pub?.id ?? d.worker,
        workerBioId: d.worker,
        workerName: d.workerUsername,
        picture: pub?.picture,
        verified: pub?.verified ?? false,
        rating: pub?.rating ?? 0,
        experience: `${pub?.experience ?? 0} yrs`,
        category: pub?.category ?? d.serviceCategory ?? '',
        proposedRate: d.effectivePrice,
        priceUnit: d.effectivePriceUnit,
        agreedPrice: d.agreedPrice,
        message: d.latestOffer?.message || '',
        status: d.status,
        offers: d.offers,
        pendingOffer: d.pendingOffer,
        canAccept: d.canAccept,
        canCounter: d.canCounter,
        canDecline: d.canDecline,
        canCancel: d.canCancel,
        canComplete: d.canComplete,
        isTerminal: d.isTerminal,
      };
    };

    const jobView = (j) => {
      const jobDeals = deals.filter((d) => d.jobPost === j.id);
      const applicants = jobDeals.map(dealApplicantView);
      const activeAssignedDeal =
        jobDeals.find((d) => ['agreed', 'in_progress', 'completed'].includes(d.status)) || null;

      const resolvedStatus =
        activeAssignedDeal?.status === 'completed'
          ? 'Completed'
          : activeAssignedDeal
          ? 'Assigned'
          : j.status;

      return {
        ...j,
        status: resolvedStatus,
        duration: jobDuration(j),
        postedAt: timeAgo(j.createdAt),
        applicants,
        deals: jobDeals,
        applicationsCount: applicants.length,
        assignedWorker: activeAssignedDeal?.workerUsername || j.assignedWorker || '',
        assignedWorkerId: activeAssignedDeal?.worker || j.assignedWorkerId || null,
        assignedDeal: activeAssignedDeal,
        bookingId: activeAssignedDeal ? String(activeAssignedDeal.id) : null,
      };
    };

    const profileFallback =
      user?.roles?.includes('worker') && !workerById.has(user.id)
        ? {
            ...blankProfile(user.id),
            name: user.name,
            city: user.city || '',
            category: categoryLabel(user.workerBio?.expertiseCategory || user.category),
            experience: Number(user.workerBio?.yearsOfExperience ?? user.experience) || 0,
            bio: user.workerBio?.bio || user.bio || '',
          }
        : null;
    const myWorkerProfile = user?.roles?.includes('worker') ? workerById.get(user.id) || profileFallback : null;

    // Deals where the signed-in user is the worker applying to a job_post
    const myJobDeals = deals.filter((d) => d.myRole === 'worker' && d.jobPost != null);
    const activeAppliedJobIds = new Set(
      myJobDeals
        .filter((d) => ['negotiating', 'agreed', 'in_progress', 'completed'].includes(d.status))
        .map((d) => d.jobPost)
    );

    const dealToBookingView = (d) => {
      const j = d.jobPost != null ? jobById.get(d.jobPost) : null;
      const svc = d.workerService != null ? publicWorkerByServiceId.get(d.workerService) : publicWorkerByBioId.get(d.worker);
      const localPayment = localBookingById.get(String(d.id));

      const title = d.jobTitle || j?.title || `${d.serviceCategory || svc?.category || 'Service'} Hire`;
      const category = j?.category || d.serviceCategory || svc?.category || 'Service';
      const city = j?.city || svc?.city || '';
      const area = j?.area || svc?.area || '';
      const startDate = j?.startDate || d.agreedAt || d.createdAt;
      const durationType = j?.durationType || (d.effectivePriceUnit === 'flat' ? 'task' : d.effectivePriceUnit || 'day');
      const durationCount = j?.durationCount || 1;
      const rate = d.effectivePrice;
      const payUnit = d.effectivePriceUnit || 'day';
      const total =
        j?.durationCount && !['flat', 'permanent'].includes(payUnit) && j?.durationUnit === payUnit
          ? rate * Number(j.durationCount)
          : rate;

      const uiStatus =
        d.status === 'agreed' || d.status === 'in_progress'
          ? 'confirmed'
          : d.status === 'negotiating'
          ? 'pending'
          : d.status;

      return {
        id: String(d.id),
        bookingId: String(d.id),
        dealId: d.id,
        deal: d,
        source: d.jobPost != null ? 'job' : 'offer',
        jobId: d.jobPost,
        workerServiceId: d.workerService,
        title,
        jobTitle: title,
        category,
        clientName: d.clientUsername,
        clientId: d.myRole === 'client' ? meId : d.clientUsername,
        clientProfileId: d.client,
        workerName: d.workerUsername,
        workerId: svc?.id ?? d.workerService ?? d.worker,
        workerBioId: d.worker,
        workerUserId: d.myRole === 'worker' ? meId : d.workerUsername,
        startDate,
        durationType,
        durationCount,
        date: formatDate(startDate),
        time: j ? jobDuration(j) : `Per ${priceUnitLabel(payUnit)}`,
        status: uiStatus,
        dealStatus: d.status,
        city,
        area,
        location: [area, city].filter(Boolean).join(', ') || '—',
        pay: formatPriceWithUnit(rate, payUnit),
        rate,
        payUnit,
        total,
        notes: d.openingOffer?.message || '',
        createdAt: d.createdAt,
        agreedAt: d.agreedAt,
        completedAt: d.completedAt,
        paymentStatus: localPayment?.paymentStatus || 'unpaid',
        paymentMethod: localPayment?.paymentMethod || null,
        transactionId: localPayment?.transactionId || null,
        paidAt: localPayment?.paidAt ? formatDate(localPayment.paidAt) : null,
      };
    };

    const dealToOfferView = (d) => {
      const svc = d.workerService != null ? publicWorkerByServiceId.get(d.workerService) : publicWorkerByBioId.get(d.worker);
      const isBookedOrDone = ['agreed', 'in_progress', 'completed'].includes(d.status);
      const uiStatus =
        d.status === 'agreed' || d.status === 'in_progress'
          ? 'accepted'
          : d.status === 'negotiating'
          ? 'pending'
          : d.status;

      return {
        id: d.id,
        deal: d,
        clientId: d.client,
        clientName: d.clientUsername,
        city: svc?.city || '',
        area: svc?.area || '',
        workerId: svc?.id ?? d.workerService ?? d.worker,
        workerServiceId: d.workerService,
        workerBioId: d.worker,
        workerName: d.workerUsername,
        category: d.serviceCategory || svc?.category || 'Service',
        durationType: d.effectivePriceUnit === 'flat' ? 'task' : d.effectivePriceUnit || 'day',
        durationCount: 1,
        startDate: d.agreedAt || d.createdAt,
        rate: d.effectivePrice,
        payUnit: d.effectivePriceUnit || 'day',
        total: d.effectivePrice,
        note: d.latestOffer?.message || '',
        status: uiStatus,
        dealStatus: d.status,
        bookingId: isBookedOrDone ? String(d.id) : null,
        offers: d.offers,
        pendingOffer: d.pendingOffer,
        canAccept: d.canAccept,
        canCounter: d.canCounter,
        canDecline: d.canDecline,
        canCancel: d.canCancel,
        canComplete: d.canComplete,
        isTerminal: d.isTerminal,
        createdAt: d.createdAt,
      };
    };

    const receivedOffers = deals
      .filter((d) => d.myRole === 'worker' && (d.workerService != null || d.initiatedBy === 'client'))
      .map(dealToOfferView);

    const sentOffers = deals
      .filter((d) => d.myRole === 'client' && (d.workerService != null || d.initiatedBy === 'client'))
      .map(dealToOfferView);

    const confirmedWorkerBookings = deals
      .filter((d) => d.myRole === 'worker' && ['agreed', 'in_progress', 'completed'].includes(d.status))
      .map(dealToBookingView);

    const confirmedClientBookings = deals
      .filter((d) => d.myRole === 'client' && ['agreed', 'in_progress', 'completed'].includes(d.status))
      .map(dealToBookingView);

    const reviewView = (r) => ({ ...r, date: formatDate(r.date) });

    const notificationView = (n) => ({ ...n, timeAgo: timeAgo(n.createdAt) });
    const myNotificationsRaw = db.notifications.filter((n) => n.userId === meId);

    const myConversationsRaw = db.conversations
      .filter((c) => c.participantIds.includes(meId))
      .map((c) => {
        const otherId = c.participantIds.find((id) => id !== meId);
        const unread = db.messages.filter((m) => m.conversationId === c.id && m.senderId !== meId && !m.isRead).length;
        return {
          id: c.id,
          otherUserId: otherId,
          otherUserName: c.participantNames?.[otherId] || 'User',
          lastMessageAt: c.lastMessageAt,
          lastMessageTimeAgo: c.lastMessageAt ? timeAgo(c.lastMessageAt) : '',
          lastMessageText: c.lastMessageText,
          unread,
        };
      })
      .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));

    return {
      deals,
      getDeal: (id) =>
        deals.find((d) => String(d.id) === String(id) || `deal-${d.id}` === String(id)) || null,
      myWorkerProfile,
      listedWorkers: publicWorkers.filter((w) => w.isOnDuty && w.workerBioId !== (user?.workerBioId ?? null)),
      myJobs: jobs.filter((j) => j.isMine).map(jobView),
      openJobs: jobs
        .filter((j) => j.status === 'Open' && !j.isMine)
        .map((j) => {
          const myDeal = myJobDeals.find((d) => d.jobPost === j.id) || null;
          return {
            ...jobView(j),
            applied: activeAppliedJobIds.has(j.id),
            myDeal,
          };
        }),
      myApplications: myJobDeals.map((d) => {
        const j = jobById.get(d.jobPost);
        const isAccepted = ['agreed', 'in_progress', 'completed'].includes(d.status);
        const uiStatus = isAccepted ? 'accepted' : d.status === 'negotiating' ? 'pending' : d.status;
        return {
          id: d.id,
          deal: d,
          jobId: d.jobPost,
          title: d.jobTitle || j?.title || `Job #${d.jobPost}`,
          clientName: d.clientUsername || j?.clientName || '—',
          category: j?.category || d.serviceCategory || 'Service',
          city: j?.city || '—',
          area: j?.area || '',
          duration: j ? jobDuration(j) : `Per ${priceUnitLabel(d.effectivePriceUnit)}`,
          startDate: j?.startDate || d.createdAt,
          proposedRate: d.effectivePrice,
          priceUnit: d.effectivePriceUnit,
          agreedPrice: d.agreedPrice,
          status: uiStatus,
          dealStatus: d.status,
          offers: d.offers,
          pendingOffer: d.pendingOffer,
          canAccept: d.canAccept,
          canCounter: d.canCounter,
          canDecline: d.canDecline,
          canCancel: d.canCancel,
          isTerminal: d.isTerminal,
          bookingId: isAccepted ? String(d.id) : null,
          appliedDate: formatDate(d.createdAt),
        };
      }),
      mySchedule: confirmedWorkerBookings,
      myBookingsAsClient: confirmedClientBookings,
      receivedOffers,
      pendingOfferCount: receivedOffers.filter((o) => o.dealStatus === 'negotiating').length,
      sentOffers,
      clientReviews: db.reviews.filter((r) => r.clientId === meId).map(reviewView),
      workerReviews: db.reviews.filter((r) => r.workerId === meId).map(reviewView),
      getWorker: (id) =>
        publicWorkers.find(
          (w) =>
            String(w.id) === String(id) ||
            String(w.workerBioId) === String(id) ||
            w.username === String(id)
        ) || null,
      getWorkerReviews: (id) => db.reviews.filter((r) => String(r.workerId) === String(id)).map(reviewView),
      myServices: apiServices,
      getBooking: (id) => {
        const matchedDeal = deals.find(
          (d) => String(d.id) === String(id) || `deal-${d.id}` === String(id)
        );
        if (matchedDeal) return dealToBookingView(matchedDeal);
        return db.bookings.find((b) => String(b.id) === String(id)) || null;
      },
      allWorkers: db.workers,
      myConversations: myConversationsRaw,
      unreadMessageCount: myConversationsRaw.reduce((sum, c) => sum + c.unread, 0),
      getConversation: (id) => myConversationsRaw.find((c) => c.id === id) || null,
      getMessages: (conversationId) =>
        db.messages.filter((m) => m.conversationId === conversationId).map((m) => ({ ...m, isMine: m.senderId === meId })),
      myNotifications: myNotificationsRaw.map(notificationView),
      unreadNotificationCount: myNotificationsRaw.filter((n) => !n.isRead).length,
    };
  }, [db, jobs, deals, user, meId, publicWorkers, apiServices]);

  return (
    <MarketplaceContext.Provider
      value={{
        ...views,
        jobsStatus,
        refreshJobs: loadJobs,
        workersStatus,
        refreshWorkers: loadPublicWorkers,
        servicesStatus,
        dealsStatus,
        refreshDeals: loadDeals,
        refreshDeal,
        postWorkerService,
        toggleWorkerServiceAvailability,
        removeWorkerService,
        upsertWorkerProfile,
        setWorkerDuty,
        setWorkerVerification,
        createJob,
        patchJob,
        removeJob,
        applyToJob,
        acceptApplicant,
        createOffer,
        respondToOffer,
        sendDealCounterOffer,
        acceptDealOffer,
        declineDealOffer,
        cancelActiveDeal,
        completeActiveDeal,
        addReview,
        startConversation,
        sendMessage,
        markConversationRead,
        payForBooking,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}
