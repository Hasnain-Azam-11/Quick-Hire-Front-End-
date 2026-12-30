import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { todayISO } from '../constants/hiring';

const PlatformContext = createContext(null);

export const PLATFORM_STORAGE_KEY = 'quickhire_v2_platform_store_v1';
export const COMMISSION_RATE_FREELANCER = 15; // BR-4: Flat 15% commission on Freelancer jobs
export const DEFAULT_TIMEOUT_MINUTES = 15; // BR-6: Timeout escalation threshold

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export const REQUEST_STATUS_LABELS = {
  open_for_bids: 'Open for Bids',
  waiting_client_fallback: 'All Team Busy',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const ADMIN_ROLE_LABELS = {
  super_admin: 'Super Admin',
  dispatcher: 'Dispatcher',
  finance: 'Finance Admin',
};

export function buildInitialPlatformStore() {
  const today = todayISO();
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString();
  const minsFromNow = (m) => new Date(now + m * 60 * 1000).toISOString();

  const categories = [
    {
      id: 'cat-handyman',
      name: 'Handyman',
      slug: 'handyman',
      description: 'Plumbing, electrical wiring, AC repair, carpentry, and general home maintenance.',
      pro_fixed_price: 2500,
      price_unit: 'flat',
      is_active: true,
    },
    {
      id: 'cat-cleaning',
      name: 'Cleaning',
      slug: 'cleaning',
      description: 'Deep house cleaning, sofa & carpet wash, kitchen & bathroom sanitization.',
      pro_fixed_price: 2200,
      price_unit: 'flat',
      is_active: true,
    },
    {
      id: 'cat-driving',
      name: 'Driving',
      slug: 'driving',
      description: 'Trained personal drivers for daily commutes, airport drops, and intercity trips.',
      pro_fixed_price: 2800,
      price_unit: 'day',
      is_active: true,
    },
    {
      id: 'cat-cooking',
      name: 'Cooking',
      slug: 'cooking',
      description: 'Home chefs for daily meals, dawat prep, and hygienic family cooking.',
      pro_fixed_price: 2000,
      price_unit: 'day',
      is_active: true,
    },
    {
      id: 'cat-caregiving',
      name: 'Caregiving',
      slug: 'caregiving',
      description: 'Verified nannies, elder care attendants, and home medical assistance.',
      pro_fixed_price: 2600,
      price_unit: 'day',
      is_active: true,
    },
    {
      id: 'cat-moving',
      name: 'Moving',
      slug: 'moving',
      description: 'Home and office shifting, furniture packing, loading, and unloading.',
      pro_fixed_price: 4500,
      price_unit: 'flat',
      is_active: true,
    },
    {
      id: 'cat-gardening',
      name: 'Gardening',
      slug: 'gardening',
      description: 'Lawn mowing, plant trimming, seasonal landscaping, and garden maintenance.',
      pro_fixed_price: 1800,
      price_unit: 'flat',
      is_active: true,
    },
    {
      id: 'cat-tutoring',
      name: 'Tutoring',
      slug: 'tutoring',
      description: 'Home tutors for O/A Levels, matric, sciences, maths, and Quran classes.',
      pro_fixed_price: 1500,
      price_unit: 'hour',
      is_active: true,
    },
    {
      id: 'cat-event_staffing',
      name: 'Event Staffing',
      slug: 'event_staffing',
      description: 'Event ushers, valet team, hospitality servers, and setup crew.',
      pro_fixed_price: 3500,
      price_unit: 'flat',
      is_active: true,
    },
    {
      id: 'cat-security',
      name: 'Security',
      slug: 'security',
      description: 'Trained residential gate guards and event security personnel.',
      pro_fixed_price: 2400,
      price_unit: 'day',
      is_active: true,
    },
    {
      id: 'cat-beauty',
      name: 'Beauty',
      slug: 'beauty',
      description: 'At-home salon services, grooming, hair styling, and bridal makeup.',
      pro_fixed_price: 3800,
      price_unit: 'flat',
      is_active: true,
    },
    {
      id: 'cat-construction',
      name: 'Construction',
      slug: 'construction',
      description: 'Masonry, tiling, wall plastering, painting, and renovation support.',
      pro_fixed_price: 3200,
      price_unit: 'day',
      is_active: true,
    },
  ];

  const workers = [
    {
      id: 'wb-ali-team',
      user_id: 'ali_team',
      username: 'ali_team',
      name: 'Ali Raza',
      phone: '0300-1112233',
      picture: null,
      cnic: '35202-4455667-1',
      age: 29,
      gender: 'M',
      city: 'Lahore',
      area: 'DHA Phase 5',
      category_id: 'cat-handyman',
      years_of_experience: 6,
      bio: 'Senior electrician & plumbing specialist on the QuickHire Pro salaried team.',
      worker_type: 'team',
      verification_status: 'approved',
      is_verified: true,
      is_available: true,
      monthly_salary: 45000,
      average_rating: 4.9,
      reviews_count: 14,
      approved_by: 'superadmin',
      rejection_reason: '',
      created_at: minsAgo(20000),
    },
    {
      id: 'wb-fatima-team',
      user_id: 'fatima_team',
      username: 'fatima_team',
      name: 'Fatima Noor',
      phone: '0321-4455667',
      picture: null,
      cnic: '35202-9988776-2',
      age: 27,
      gender: 'F',
      city: 'Lahore',
      area: 'Gulberg',
      category_id: 'cat-cleaning',
      years_of_experience: 4,
      bio: 'Salaried QuickHire Pro deep-cleaning specialist trained in eco-safe sanitization.',
      worker_type: 'team',
      verification_status: 'approved',
      is_verified: true,
      is_available: true,
      monthly_salary: 38000,
      average_rating: 4.8,
      reviews_count: 19,
      approved_by: 'superadmin',
      rejection_reason: '',
      created_at: minsAgo(18000),
    },
    {
      id: 'wb-kamran-team',
      user_id: 'kamran_team',
      username: 'kamran_team',
      name: 'Kamran Siddiqui',
      phone: '0333-8899001',
      picture: null,
      cnic: '42101-7766554-3',
      age: 34,
      gender: 'M',
      city: 'Karachi',
      area: 'Clifton',
      category_id: 'cat-handyman',
      years_of_experience: 8,
      bio: 'Salaried QuickHire Pro AC & inverter technician covering Karachi.',
      worker_type: 'team',
      verification_status: 'approved',
      is_verified: true,
      is_available: true,
      monthly_salary: 52000,
      average_rating: 4.9,
      reviews_count: 23,
      approved_by: 'superadmin',
      rejection_reason: '',
      created_at: minsAgo(16000),
    },
    {
      id: 'wb-bilal-free',
      user_id: 'bilal_free',
      username: 'bilal_free',
      name: 'Bilal Ahmed',
      phone: '0301-9988112',
      picture: null,
      cnic: '35201-1234567-5',
      age: 31,
      gender: 'M',
      city: 'Lahore',
      area: 'Johar Town',
      category_id: 'cat-handyman',
      years_of_experience: 7,
      bio: 'Independent certified electrician, plumbing, and generator repair expert.',
      worker_type: 'freelancer',
      verification_status: 'approved',
      is_verified: true,
      is_available: true,
      monthly_salary: null,
      average_rating: 4.9,
      reviews_count: 31,
      approved_by: 'superadmin',
      rejection_reason: '',
      created_at: minsAgo(14000),
    },
    {
      id: 'wb-usman-free',
      user_id: 'usman_free',
      username: 'usman_free',
      name: 'Usman Tariq',
      phone: '0345-2233445',
      picture: null,
      cnic: '35202-6543210-9',
      age: 26,
      gender: 'M',
      city: 'Lahore',
      area: 'Model Town',
      category_id: 'cat-handyman',
      years_of_experience: 4,
      bio: 'Fast and reliable handyman for fixtures, drilling, wiring, and plumbing leaks.',
      worker_type: 'freelancer',
      verification_status: 'approved',
      is_verified: true,
      is_available: true,
      monthly_salary: null,
      average_rating: 4.6,
      reviews_count: 12,
      approved_by: 'superadmin',
      rejection_reason: '',
      created_at: minsAgo(11000),
    },
    {
      id: 'wb-sana-pending',
      user_id: 'sana_pending',
      username: 'sana_pending',
      name: 'Sana Malik',
      phone: '0312-7766554',
      picture: null,
      cnic: '35202-3322110-4',
      age: 25,
      gender: 'F',
      city: 'Lahore',
      area: 'Bahria Town',
      category_id: 'cat-cleaning',
      years_of_experience: 3,
      bio: 'Experienced in residential deep cleaning and kitchen organization.',
      worker_type: null,
      verification_status: 'pending',
      is_verified: false,
      is_available: false,
      monthly_salary: null,
      average_rating: 0,
      reviews_count: 0,
      approved_by: null,
      rejection_reason: '',
      created_at: minsAgo(180),
    },
    {
      id: 'wb-hamza-pending',
      user_id: 'hamza_pending',
      username: 'hamza_pending',
      name: 'Hamza Qureshi',
      phone: '0302-6655443',
      picture: null,
      cnic: '61101-4433221-7',
      age: 30,
      gender: 'M',
      city: 'Islamabad',
      area: 'F-10',
      category_id: 'cat-driving',
      years_of_experience: 6,
      bio: 'LTV license holder with 6 years of executive & intercity driving experience.',
      worker_type: null,
      verification_status: 'pending',
      is_verified: false,
      is_available: false,
      monthly_salary: null,
      average_rating: 0,
      reviews_count: 0,
      approved_by: null,
      rejection_reason: '',
      created_at: minsAgo(90),
    },
  ];

  // Seed realistic service requests demonstrating all v2.0 flows:
  // 1) Active Pro Team task assigned to Ali Raza (Cash)
  // 2) Open Freelancer bidding task with 2 anonymous offers waiting for Client selection
  // 3) Completed Cash Pro task awaiting Client Cash Confirmation (Worker already confirmed!)
  // 4) Timed-out Freelancer task (> 15 mins unassigned) showing up in Dispatcher Alerts!
  // 5) Completed & Paid Freelancer task (Online) with 15% commission & 5-star review
  const requests = [
    {
      id: 'req-101',
      client_id: 'ahmed_client',
      client_name: 'Ahmed Khan',
      client_phone: '0300-5551234',
      category_id: 'cat-handyman',
      tier: 'pro',
      description: 'UPS inverter wiring check and two kitchen breaker replacements.',
      city: 'Lahore',
      area: 'DHA Phase 5',
      address: 'House 42-B, Street 9, Sector K, DHA Phase 5, Lahore',
      scheduled_date: today,
      scheduled_time: '14:00',
      payment_method: 'cash',
      offered_price: null,
      agreed_price: 2500,
      price_unit: 'flat',
      status: 'assigned',
      assigned_worker_id: 'wb-ali-team',
      assigned_by_id: null,
      allow_freelancer_fallback: false,
      timeout_alert_at: null,
      created_at: minsAgo(55),
      assigned_at: minsAgo(54),
      completed_at: null,
    },
    {
      id: 'req-102',
      client_id: 'ahmed_client',
      client_name: 'Ahmed Khan',
      client_phone: '0300-5551234',
      category_id: 'cat-handyman',
      tier: 'freelancer',
      description: 'Mount 3 wall shelves and fix leaking bathroom washbasin mixer.',
      city: 'Lahore',
      area: 'Johar Town',
      address: 'House 18, Block G2, Johar Town, Lahore',
      scheduled_date: today,
      scheduled_time: '16:30',
      payment_method: 'cash',
      offered_price: 2000,
      agreed_price: null,
      price_unit: 'flat',
      status: 'open_for_bids',
      assigned_worker_id: null,
      assigned_by_id: null,
      allow_freelancer_fallback: true,
      timeout_alert_at: minsFromNow(10),
      created_at: minsAgo(5),
      assigned_at: null,
      completed_at: null,
    },
    {
      id: 'req-103',
      client_id: 'ahmed_client',
      client_name: 'Ahmed Khan',
      client_phone: '0300-5551234',
      category_id: 'cat-cleaning',
      tier: 'pro',
      description: 'Full 2-bedroom apartment deep cleaning & kitchen hood degreasing.',
      city: 'Lahore',
      area: 'Gulberg',
      address: 'Flat 304, Pearl Residency, Main Blvd Gulberg, Lahore',
      scheduled_date: today,
      scheduled_time: '10:00',
      payment_method: 'cash',
      offered_price: null,
      agreed_price: 2200,
      price_unit: 'flat',
      status: 'completed',
      assigned_worker_id: 'wb-fatima-team',
      assigned_by_id: null,
      allow_freelancer_fallback: false,
      timeout_alert_at: null,
      created_at: minsAgo(320),
      assigned_at: minsAgo(319),
      completed_at: minsAgo(40),
    },
    {
      id: 'req-104',
      client_id: 'sara_client',
      client_name: 'Sara Javed',
      client_phone: '0322-4449876',
      category_id: 'cat-driving',
      tier: 'freelancer',
      description: 'Need experienced driver for full-day Lahore to Islamabad return trip.',
      city: 'Lahore',
      area: 'Model Town',
      address: 'House 7-C, Model Town, Lahore',
      scheduled_date: today,
      scheduled_time: '18:00',
      payment_method: 'online',
      offered_price: 2400,
      agreed_price: null,
      price_unit: 'day',
      status: 'open_for_bids',
      assigned_worker_id: null,
      assigned_by_id: null,
      allow_freelancer_fallback: true,
      timeout_alert_at: minsAgo(8), // Past timeout -> shows in Dispatcher Alert Queue!
      created_at: minsAgo(23),
      assigned_at: null,
      completed_at: null,
    },
    {
      id: 'req-105',
      client_id: 'ahmed_client',
      client_name: 'Ahmed Khan',
      client_phone: '0300-5551234',
      category_id: 'cat-handyman',
      tier: 'freelancer',
      description: 'Replace ceiling fan capacitor and repair lounge dimmer switch.',
      city: 'Lahore',
      area: 'DHA Phase 5',
      address: 'House 42-B, Street 9, Sector K, DHA Phase 5, Lahore',
      scheduled_date: today,
      scheduled_time: '09:00',
      payment_method: 'online',
      offered_price: 1800,
      agreed_price: 2000,
      price_unit: 'flat',
      status: 'completed',
      assigned_worker_id: 'wb-bilal-free',
      assigned_by_id: null,
      allow_freelancer_fallback: true,
      timeout_alert_at: null,
      created_at: minsAgo(1500),
      assigned_at: minsAgo(1490),
      completed_at: minsAgo(1200),
    },
  ];

  const offers = [
    {
      id: 'off-201',
      service_request_id: 'req-102',
      worker_id: 'wb-bilal-free',
      proposed_price: 2000,
      message: 'I have a concrete drill and plumbing sealants ready, can arrive on time.',
      status: 'pending',
      created_at: minsAgo(3),
    },
    {
      id: 'off-202',
      service_request_id: 'req-102',
      worker_id: 'wb-usman-free',
      proposed_price: 1850,
      message: 'Can do both shelves and mixer fix cleanly for Rs. 1,850.',
      status: 'pending',
      created_at: minsAgo(2),
    },
    {
      id: 'off-203',
      service_request_id: 'req-105',
      worker_id: 'wb-bilal-free',
      proposed_price: 2000,
      message: 'Includes genuine capacitor and dimmer replacement.',
      status: 'accepted',
      created_at: minsAgo(1495),
    },
  ];

  const payments = [
    {
      id: 'pay-301',
      service_request_id: 'req-103',
      amount: 2200,
      commission_rate: 0,
      commission_amount: 0,
      worker_earning: 0,
      method: 'cash',
      status: 'pending', // Worker confirmed cash; awaiting Client confirmation!
      worker_cash_confirmed: true,
      client_cash_confirmed: false,
      dispute_note: '',
      transaction_ref: null,
      paid_at: null,
      created_at: minsAgo(40),
    },
    {
      id: 'pay-302',
      service_request_id: 'req-105',
      amount: 2000,
      commission_rate: 15,
      commission_amount: 300,
      worker_earning: 1700,
      method: 'online',
      status: 'paid',
      worker_cash_confirmed: false,
      client_cash_confirmed: false,
      dispute_note: '',
      transaction_ref: 'QH-ONL-98241',
      paid_at: minsAgo(1195),
      created_at: minsAgo(1200),
    },
  ];

  // Seed one unpaid Team cash due & one unpaid Freelancer 15% commission due for Finance Admin demo
  const workerDues = [
    {
      id: 'due-401',
      payment_id: 'pay-seed-team',
      service_request_id: 'req-prev-team',
      worker_id: 'wb-ali-team',
      amount_due: 2500,
      due_type: 'team_100',
      status: 'unpaid',
      settled_by: null,
      settled_at: null,
      created_at: minsAgo(2880),
    },
    {
      id: 'due-402',
      payment_id: 'pay-seed-free',
      service_request_id: 'req-prev-free',
      worker_id: 'wb-bilal-free',
      amount_due: 300,
      due_type: 'free_15',
      status: 'unpaid',
      settled_by: null,
      settled_at: null,
      created_at: minsAgo(2100),
    },
  ];

  const payouts = [
    {
      id: 'pout-501',
      worker_id: 'wb-ali-team',
      payout_type: 'monthly_salary',
      amount: 45000,
      period_month: '2026-11',
      status: 'paid',
      processed_by: 'finance',
      paid_at: minsAgo(40000),
      created_at: minsAgo(41000),
    },
    {
      id: 'pout-502',
      worker_id: 'wb-bilal-free',
      payout_type: 'freelancer_payout',
      amount: 1700,
      period_month: null,
      status: 'pending',
      processed_by: null,
      paid_at: null,
      created_at: minsAgo(1190),
    },
  ];

  const reviews = [
    {
      id: 'rev-601',
      service_request_id: 'req-105',
      client_id: 'ahmed_client',
      worker_id: 'wb-bilal-free',
      rating: 5,
      comment: 'Arrived right on time and fixed both switches neatly. Very professional!',
      created_at: minsAgo(1180),
    },
  ];

  const staffAccounts = [
    {
      id: 'staff-super',
      username: 'superadmin',
      name: 'Hasnain (Super Admin)',
      email: 'superadmin@quickhire.pk',
      password: 'admin123',
      role: 'super_admin',
      is_active: true,
      created_at: minsAgo(50000),
    },
    {
      id: 'staff-dispatch',
      username: 'dispatcher',
      name: 'Zain (Dispatcher)',
      email: 'dispatch@quickhire.pk',
      password: 'admin123',
      role: 'dispatcher',
      is_active: true,
      created_at: minsAgo(45000),
    },
    {
      id: 'staff-finance',
      username: 'finance',
      name: 'Ayesha (Finance Admin)',
      email: 'finance@quickhire.pk',
      password: 'admin123',
      role: 'finance',
      is_active: true,
      created_at: minsAgo(45000),
    },
  ];

  return {
    categories,
    workers,
    requests,
    offers,
    payments,
    workerDues,
    payouts,
    reviews,
    staffAccounts,
    rejectedByWorker: {},
  };
}

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(PLATFORM_STORAGE_KEY));
    if (raw && Array.isArray(raw.categories) && Array.isArray(raw.workers) && Array.isArray(raw.requests)) {
      return {
        ...buildInitialPlatformStore(),
        ...raw,
      };
    }
  } catch (e) {
    console.error('Failed to load QuickHire v2 store:', e);
  }
  return buildInitialPlatformStore();
}

export function PlatformProvider({ children }) {
  const [store, setStore] = useState(loadStore);
  const [nowTs, setNowTs] = useState(() => Date.now());

  // Tick every 30s so Dispatcher SLA timeout alerts update live while keeping render pure.
  useEffect(() => {
    const id = setInterval(() => setNowTs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error('Failed to persist QuickHire v2 store:', e);
    }
  }, [store]);

  // Real-time sync across tabs so testing Client, Worker & Admin in parallel tabs works seamlessly!
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === PLATFORM_STORAGE_KEY && e.newValue) {
        try {
          setStore(JSON.parse(e.newValue));
        } catch {
          // ignore parse error
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = buildInitialPlatformStore();
    setStore(fresh);
    localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(fresh));
  }, []);

  // ===== Lookups =====
  const categoryById = useMemo(
    () => new Map(store.categories.map((c) => [c.id, c])),
    [store.categories]
  );

  const workerById = useMemo(
    () => new Map(store.workers.map((w) => [w.id, w])),
    [store.workers]
  );

  const getWorkerByUserId = useCallback(
    (userId) =>
      store.workers.find((w) => w.user_id === userId || w.username === userId) || null,
    [store.workers]
  );

  const getTodayTaskCount = useCallback(
    (workerId, requestsList = store.requests) => {
      const today = todayISO();
      return requestsList.filter(
        (r) =>
          r.assigned_worker_id === workerId &&
          r.scheduled_date === today &&
          ['assigned', 'in_progress', 'completed'].includes(r.status)
      ).length;
    },
    [store.requests]
  );

  // ===== Contact-Masked Views (BR-1 & BR-7) =====
  // Strips phone numbers on both sides and hides full street address until assigned.
  const decorateRequest = useCallback(
    (req, { viewerRole = 'client', viewerId = null } = {}) => {
      if (!req) return null;
      const category = categoryById.get(req.category_id) || null;
      const worker = req.assigned_worker_id ? workerById.get(req.assigned_worker_id) : null;
      const payment = store.payments.find((p) => p.service_request_id === req.id) || null;
      const review = store.reviews.find((r) => r.service_request_id === req.id) || null;
      const rawOffers = store.offers.filter((o) => o.service_request_id === req.id);

      // BR-7: Anonymous offers for Client (NO worker name, NO phone, NO CNIC)
      const anonymousOffers = rawOffers.map((o) => {
        const w = workerById.get(o.worker_id);
        return {
          id: o.id,
          service_request_id: o.service_request_id,
          proposed_price: o.proposed_price,
          message: o.message,
          status: o.status,
          created_at: o.created_at,
          worker_rating: w?.average_rating ?? 0,
          worker_reviews_count: w?.reviews_count ?? 0,
          // Keep worker_id only for internal admin/freelancer checks, never display name to client
          ...(viewerRole !== 'client' ? { worker_id: o.worker_id, worker_name: w?.name } : {}),
        };
      });

      const isAssignedToThisWorker =
        viewerRole === 'worker' && worker && (worker.user_id === viewerId || worker.id === viewerId);

      // BR-1: Contact Shield — phone numbers NEVER exposed to Client or Worker
      const assignedWorkerSafe = worker
        ? {
            id: worker.id,
            name: worker.name,
            picture: worker.picture,
            average_rating: worker.average_rating,
            reviews_count: worker.reviews_count,
            worker_type: worker.worker_type,
            years_of_experience: worker.years_of_experience,
            is_verified: worker.is_verified,
          }
        : null;

      // Full street address visible only to Client, Admin, or the Assigned Worker
      const showStreetAddress =
        viewerRole === 'client' || viewerRole === 'admin' || isAssignedToThisWorker;

      const isTimedOut =
        ['open_for_bids', 'waiting_client_fallback'].includes(req.status) &&
        Boolean(req.timeout_alert_at) &&
        new Date(req.timeout_alert_at).getTime() <= nowTs;

      return {
        ...req,
        client_phone: viewerRole === 'admin' ? req.client_phone : undefined,
        address: showStreetAddress ? req.address : 'Address hidden until your offer is accepted',
        category_name: category?.name || 'Service',
        category_slug: category?.slug || '',
        category_fixed_price: category?.pro_fixed_price ?? 0,
        category_price_unit: category?.price_unit || 'flat',
        assigned_worker: assignedWorkerSafe,
        payment,
        review,
        offers: anonymousOffers,
        pending_offers_count: rawOffers.filter((o) => o.status === 'pending').length,
        is_timed_out: isTimedOut,
      };
    },
    [categoryById, workerById, store.payments, store.reviews, store.offers, nowTs]
  );

  // ===== 1. CLIENT ACTIONS =====

  // FR-3, FR-4, FR-5, BR-2, BR-5: Unified Service Request + Pro Auto-Assign Engine
  const createServiceRequest = useCallback(
    (payload, clientUser) => {
      const cat = store.categories.find(
        (c) => c.id === payload.category_id || c.slug === payload.category_slug
      );
      if (!cat) throw new Error('Selected service category not found.');

      const nowIso = new Date().toISOString();
      const timeoutIso = new Date(Date.now() + DEFAULT_TIMEOUT_MINUTES * 60 * 1000).toISOString();
      const tier = payload.tier === 'freelancer' ? 'freelancer' : 'pro';

      let status = 'open_for_bids';
      let assigned_worker_id = null;
      let agreed_price = null;
      let assigned_at = null;
      let timeout_alert_at = timeoutIso;

      if (tier === 'pro') {
        // BR-5: Lock fixed admin-defined Pro price
        agreed_price = Number(cat.pro_fixed_price);

        // FR-5: Auto-Assign Engine — filter verified, available Team Members in exact city & category
        const eligibleTeam = store.workers.filter(
          (w) =>
            w.worker_type === 'team' &&
            w.is_verified &&
            w.is_available &&
            w.city.toLowerCase() === String(payload.city || '').toLowerCase() &&
            w.category_id === cat.id
        );

        if (eligibleTeam.length > 0) {
          // Sort by fewest active/completed tasks today
          eligibleTeam.sort((a, b) => getTodayTaskCount(a.id) - getTodayTaskCount(b.id));
          assigned_worker_id = eligibleTeam[0].id;
          status = 'assigned';
          assigned_at = nowIso;
          timeout_alert_at = null;
        } else {
          // FR-6: No team member free -> prompt client for fallback
          status = 'waiting_client_fallback';
          timeout_alert_at = timeoutIso;
        }
      }

      const newReq = {
        id: uid('req'),
        client_id: clientUser?.id || clientUser?.username || 'ahmed_client',
        client_name: clientUser?.name || 'Client',
        client_phone: clientUser?.phone || '0300-0000000',
        category_id: cat.id,
        tier,
        description: String(payload.description || '').trim(),
        city: payload.city,
        area: String(payload.area || '').trim(),
        address: String(payload.address || '').trim(),
        scheduled_date: payload.scheduled_date || todayISO(),
        scheduled_time: payload.scheduled_time || '12:00',
        payment_method: payload.payment_method === 'online' ? 'online' : 'cash',
        offered_price: tier === 'freelancer' ? Number(payload.offered_price) || 0 : null,
        agreed_price,
        price_unit: cat.price_unit,
        status,
        assigned_worker_id,
        assigned_by_id: null,
        allow_freelancer_fallback: tier === 'freelancer',
        timeout_alert_at,
        created_at: nowIso,
        assigned_at,
        completed_at: null,
      };

      setStore((prev) => ({
        ...prev,
        requests: [newReq, ...prev.requests],
      }));

      return newReq;
    },
    [store.categories, store.workers, getTodayTaskCount]
  );

  // FR-6, BR-2: Client handles Pro Team Busy fallback
  const handleProFallback = useCallback((requestId, action, customFare = null) => {
    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== requestId) return r;
        if (action === 'freelancer') {
          return {
            ...r,
            tier: 'freelancer',
            status: 'open_for_bids',
            allow_freelancer_fallback: true,
            offered_price: customFare ? Number(customFare) : r.agreed_price,
            agreed_price: null,
            timeout_alert_at: new Date(Date.now() + DEFAULT_TIMEOUT_MINUTES * 60 * 1000).toISOString(),
          };
        }
        if (action === 'cancel') {
          return { ...r, status: 'cancelled', timeout_alert_at: null };
        }
        // 'wait' -> keep waiting_client_fallback & trigger immediate Dispatcher visibility
        return {
          ...r,
          timeout_alert_at: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const cancelServiceRequest = useCallback((requestId) => {
    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId && !['in_progress', 'completed'].includes(r.status)
          ? { ...r, status: 'cancelled', timeout_alert_at: null }
          : r
      ),
    }));
  }, []);

  // FR-7, BR-7: Client atomically accepts one anonymous Freelancer offer
  const acceptOffer = useCallback((requestId, offerId) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const target = prev.offers.find(
        (o) => o.id === offerId && o.service_request_id === requestId && o.status === 'pending'
      );
      if (!target) return prev;

      return {
        ...prev,
        offers: prev.offers.map((o) => {
          if (o.service_request_id !== requestId) return o;
          if (o.id === offerId) return { ...o, status: 'accepted' };
          if (o.status === 'pending') return { ...o, status: 'rejected' };
          return o;
        }),
        requests: prev.requests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'assigned',
                assigned_worker_id: target.worker_id,
                agreed_price: Number(target.proposed_price),
                assigned_at: nowIso,
                timeout_alert_at: null,
              }
            : r
        ),
      };
    });
  }, []);

  // ===== 2. WORKER ACTIONS (ONBOARDING, AVAILABILITY, BIDDING, LIFECYCLE) =====

  // FR-2: Submit Worker Bio -> status = pending until Super Admin approves
  const submitWorkerBio = useCallback((payload, user) => {
    const userId = user?.id || user?.username;
    const nowIso = new Date().toISOString();

    setStore((prev) => {
      const existing = prev.workers.find((w) => w.user_id === userId || w.username === userId);
      const bioRecord = {
        id: existing?.id || uid('wb'),
        user_id: userId,
        username: user?.username || userId,
        name: user?.name || payload.name || 'Worker',
        phone: user?.phone || payload.phone || '0300-0000000',
        picture: user?.profilePicture || null,
        cnic: String(payload.cnic || '').trim(),
        age: Number(payload.age) || 25,
        gender: payload.gender || 'M',
        city: payload.city,
        area: String(payload.area || '').trim(),
        category_id: payload.category_id,
        years_of_experience: Number(payload.years_of_experience) || 0,
        bio: String(payload.bio || '').trim(),
        worker_type: null,
        verification_status: 'pending',
        is_verified: false,
        is_available: false,
        monthly_salary: null,
        average_rating: existing?.average_rating ?? 0,
        reviews_count: existing?.reviews_count ?? 0,
        approved_by: null,
        rejection_reason: '',
        created_at: existing?.created_at || nowIso,
      };

      return {
        ...prev,
        workers: existing
          ? prev.workers.map((w) => (w.id === existing.id ? bioRecord : w))
          : [bioRecord, ...prev.workers],
      };
    });
  }, []);

  // FR-5 / Team Worker Availability Toggle (Online / On Leave)
  const toggleTeamAvailability = useCallback((workerId, isAvailable) => {
    setStore((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === workerId ? { ...w, is_available: Boolean(isAvailable) } : w
      ),
    }));
  }, []);

  // FR-7: Freelancer submits bid (1-click accept fare OR counter-offer)
  const submitFreelancerOffer = useCallback((requestId, workerId, proposedPrice, message = '') => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      // Prevent duplicate pending offer from same freelancer on same request
      const existing = prev.offers.find(
        (o) =>
          o.service_request_id === requestId &&
          o.worker_id === workerId &&
          o.status === 'pending'
      );
      if (existing) {
        return {
          ...prev,
          offers: prev.offers.map((o) =>
            o.id === existing.id
              ? { ...o, proposed_price: Number(proposedPrice), message: String(message || '').trim() }
              : o
          ),
        };
      }
      return {
        ...prev,
        offers: [
          {
            id: uid('off'),
            service_request_id: requestId,
            worker_id: workerId,
            proposed_price: Number(proposedPrice),
            message: String(message || '').trim(),
            status: 'pending',
            created_at: nowIso,
          },
          ...prev.offers,
        ],
      };
    });
  }, []);

  // BR-3: Independent Freelancers may reject/dismiss an open request from their feed
  const rejectOpenRequestAsFreelancer = useCallback((workerId, requestId) => {
    setStore((prev) => {
      const current = prev.rejectedByWorker?.[workerId] || [];
      if (current.includes(requestId)) return prev;
      return {
        ...prev,
        rejectedByWorker: {
          ...prev.rejectedByWorker,
          [workerId]: [...current, requestId],
        },
      };
    });
  }, []);

  // FR-8: Assigned worker updates task lifecycle: assigned -> in_progress -> completed
  const startTask = useCallback((requestId) => {
    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId && r.status === 'assigned' ? { ...r, status: 'in_progress' } : r
      ),
    }));
  }, []);

  // FR-8 + Flow 4: Completing a task automatically generates the 1:1 Payment record
  const completeTask = useCallback((requestId) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const req = prev.requests.find((r) => r.id === requestId);
      if (!req || !['assigned', 'in_progress'].includes(req.status)) return prev;

      const worker = prev.workers.find((w) => w.id === req.assigned_worker_id);
      const isFreelancer = worker?.worker_type === 'freelancer';
      const amount = Number(req.agreed_price || req.offered_price || 0);
      const commissionRate = isFreelancer ? COMMISSION_RATE_FREELANCER : 0;
      const commissionAmount = Math.round((amount * commissionRate) / 100);
      const workerEarning = isFreelancer ? amount - commissionAmount : 0;

      const hasPayment = prev.payments.some((p) => p.service_request_id === requestId);
      const newPayment = hasPayment
        ? null
        : {
            id: uid('pay'),
            service_request_id: requestId,
            amount,
            commission_rate: commissionRate,
            commission_amount: commissionAmount,
            worker_earning: workerEarning,
            method: req.payment_method,
            status: 'pending',
            worker_cash_confirmed: false,
            client_cash_confirmed: false,
            dispute_note: '',
            transaction_ref: null,
            paid_at: null,
            created_at: nowIso,
          };

      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === requestId ? { ...r, status: 'completed', completed_at: nowIso } : r
        ),
        payments: newPayment ? [newPayment, ...prev.payments] : prev.payments,
      };
    });
  }, []);

  // ===== 3. PAYMENT, TWO-PARTY CASH PROOF & REVIEWS =====

  // Flow 4 (Online Path): Client pays online -> marks paid; for Freelancer, creates pending 85% Payout
  const payOnline = useCallback((paymentId, gateway = 'Online Card') => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const payment = prev.payments.find((p) => p.id === paymentId);
      if (!payment || payment.status === 'paid') return prev;
      const req = prev.requests.find((r) => r.id === payment.service_request_id);
      const worker = req ? prev.workers.find((w) => w.id === req.assigned_worker_id) : null;

      const newPayout =
        worker?.worker_type === 'freelancer' && payment.worker_earning > 0
          ? {
              id: uid('pout'),
              worker_id: worker.id,
              payout_type: 'freelancer_payout',
              amount: payment.worker_earning,
              period_month: null,
              status: 'pending',
              processed_by: null,
              paid_at: null,
              created_at: nowIso,
            }
          : null;

      return {
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                status: 'paid',
                transaction_ref: `${gateway.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`,
                paid_at: nowIso,
              }
            : p
        ),
        payouts: newPayout ? [newPayout, ...prev.payouts] : prev.payouts,
      };
    });
  }, []);

  // Helper: finalize cash payment if both worker & client confirmed -> creates 1:1 WorkerDue (BR-8)
  const applyCashConfirmation = (prev, paymentId, field) => {
    const nowIso = new Date().toISOString();
    const target = prev.payments.find((p) => p.id === paymentId);
    if (!target || target.status === 'paid') return prev;

    const updated = {
      ...target,
      [field]: true,
    };

    const bothConfirmed = updated.worker_cash_confirmed && updated.client_cash_confirmed;
    let newDue = null;

    if (bothConfirmed) {
      updated.status = 'paid';
      updated.paid_at = nowIso;

      const req = prev.requests.find((r) => r.id === updated.service_request_id);
      const worker = req ? prev.workers.find((w) => w.id === req.assigned_worker_id) : null;
      const alreadyHasDue = prev.workerDues.some((d) => d.payment_id === paymentId);

      if (worker && !alreadyHasDue) {
        const isTeam = worker.worker_type === 'team';
        newDue = {
          id: uid('due'),
          payment_id: paymentId,
          service_request_id: updated.service_request_id,
          worker_id: worker.id,
          amount_due: isTeam ? updated.amount : updated.commission_amount,
          due_type: isTeam ? 'team_100' : 'free_15',
          status: 'unpaid',
          settled_by: null,
          settled_at: null,
          created_at: nowIso,
        };
      }
    }

    return {
      ...prev,
      payments: prev.payments.map((p) => (p.id === paymentId ? updated : p)),
      workerDues: newDue ? [newDue, ...prev.workerDues] : prev.workerDues,
    };
  };

  const workerConfirmCash = useCallback((paymentId) => {
    setStore((prev) => applyCashConfirmation(prev, paymentId, 'worker_cash_confirmed'));
  }, []);

  const clientConfirmCash = useCallback((paymentId) => {
    setStore((prev) => applyCashConfirmation(prev, paymentId, 'client_cash_confirmed'));
  }, []);

  // BR-8: Cash mismatch -> raise automatic Finance dispute flag
  const disputeCashPayment = useCallback((paymentId, note = 'Cash amount / handover mismatch reported.') => {
    setStore((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId ? { ...p, status: 'disputed', dispute_note: note } : p
      ),
    }));
  }, []);

  // FR-11, BR-9: Client submits 1–5 star review (strictly once per completed & paid task)
  const submitReview = useCallback((requestId, clientId, rating, comment) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const req = prev.requests.find((r) => r.id === requestId);
      const pay = prev.payments.find((p) => p.service_request_id === requestId);
      const already = prev.reviews.some((rev) => rev.service_request_id === requestId);
      if (!req || req.status !== 'completed' || pay?.status !== 'paid' || already) return prev;

      const newReview = {
        id: uid('rev'),
        service_request_id: requestId,
        client_id: clientId,
        worker_id: req.assigned_worker_id,
        rating: Number(rating),
        comment: String(comment || '').trim(),
        created_at: nowIso,
      };

      const nextReviews = [newReview, ...prev.reviews];

      // Recalculate WorkerBio.average_rating
      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== req.assigned_worker_id) return w;
        const wReviews = nextReviews.filter((r) => r.worker_id === w.id);
        const totalCount = (w.reviews_count || 0) + 1;
        const weightedAvg =
          w.reviews_count > 0
            ? ((w.average_rating * w.reviews_count) + Number(rating)) / totalCount
            : wReviews.reduce((s, r) => s + r.rating, 0) / wReviews.length;
        return {
          ...w,
          reviews_count: totalCount,
          average_rating: Math.round(weightedAvg * 10) / 10,
        };
      });

      return {
        ...prev,
        reviews: nextReviews,
        workers: nextWorkers,
      };
    });
  }, []);

  // ===== 4. SUPER ADMIN ACTIONS =====

  const approveWorker = useCallback((workerId, { worker_type, monthly_salary = null }, adminUsername = 'superadmin') => {
    setStore((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === workerId
          ? {
              ...w,
              worker_type,
              verification_status: 'approved',
              is_verified: true,
              is_available: true,
              monthly_salary: worker_type === 'team' ? Number(monthly_salary) || 35000 : null,
              approved_by: adminUsername,
              rejection_reason: '',
            }
          : w
      ),
    }));
  }, []);

  const rejectWorker = useCallback((workerId, reason = '', adminUsername = 'superadmin') => {
    setStore((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === workerId
          ? {
              ...w,
              worker_type: null,
              verification_status: 'rejected',
              is_verified: false,
              is_available: false,
              approved_by: adminUsername,
              rejection_reason: String(reason || '').trim(),
            }
          : w
      ),
    }));
  }, []);

  const createCategory = useCallback((payload) => {
    const slug = String(payload.name || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const next = {
      id: `cat-${slug}-${Date.now().toString(36).slice(-3)}`,
      name: String(payload.name || '').trim(),
      slug,
      description: String(payload.description || '').trim(),
      pro_fixed_price: Number(payload.pro_fixed_price) || 2000,
      price_unit: payload.price_unit || 'flat',
      is_active: true,
    };
    setStore((prev) => ({ ...prev, categories: [...prev.categories, next] }));
    return next;
  }, []);

  const updateCategory = useCallback((categoryId, patch) => {
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              ...patch,
              ...(patch.pro_fixed_price !== undefined
                ? { pro_fixed_price: Number(patch.pro_fixed_price) || 0 }
                : {}),
            }
          : c
      ),
    }));
  }, []);

  const createStaffAccount = useCallback((payload) => {
    const next = {
      id: uid('staff'),
      username: String(payload.username || '').trim().toLowerCase(),
      name: String(payload.name || '').trim(),
      email: String(payload.email || '').trim(),
      password: payload.password || 'admin123',
      role: payload.role === 'finance' ? 'finance' : 'dispatcher',
      is_active: true,
      created_at: new Date().toISOString(),
    };
    setStore((prev) => ({ ...prev, staffAccounts: [...prev.staffAccounts, next] }));
    return next;
  }, []);

  const toggleStaffStatus = useCallback((staffId) => {
    setStore((prev) => ({
      ...prev,
      staffAccounts: prev.staffAccounts.map((s) =>
        s.id === staffId && s.role !== 'super_admin' ? { ...s, is_active: !s.is_active } : s
      ),
    }));
  }, []);

  // ===== 5. DISPATCHER ACTIONS =====

  // FR-12, BR-6: Manual Assign or Reassign Worker before completion (records assigned_by_id)
  const dispatcherAssignWorker = useCallback((requestId, workerId, dispatcherUsername = 'dispatcher') => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const req = prev.requests.find((r) => r.id === requestId);
      const cat = req ? prev.categories.find((c) => c.id === req.category_id) : null;
      if (!req || req.status === 'completed' || req.status === 'cancelled') return prev;

      const resolvedPrice = req.agreed_price || req.offered_price || cat?.pro_fixed_price || 2000;

      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                assigned_worker_id: workerId,
                assigned_by_id: dispatcherUsername,
                agreed_price: Number(resolvedPrice),
                status: r.status === 'in_progress' ? 'in_progress' : 'assigned',
                assigned_at: nowIso,
                timeout_alert_at: null,
              }
            : r
        ),
        offers: prev.offers.map((o) =>
          o.service_request_id === requestId && o.status === 'pending'
            ? { ...o, status: o.worker_id === workerId ? 'accepted' : 'rejected' }
            : o
        ),
      };
    });
  }, []);

  // Demo helper: force an open request to breach X-minute timeout so Dispatcher Alerts can be demonstrated
  const simulateTimeoutAlert = useCallback((requestId) => {
    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? { ...r, timeout_alert_at: new Date(Date.now() - 60 * 1000).toISOString() }
          : r
      ),
    }));
  }, []);

  // ===== 6. FINANCE ADMIN ACTIONS =====

  const settleWorkerDue = useCallback((dueId, financeUsername = 'finance') => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      workerDues: prev.workerDues.map((d) =>
        d.id === dueId
          ? { ...d, status: 'settled', settled_by: financeUsername, settled_at: nowIso }
          : d
      ),
    }));
  }, []);

  const resolveCashDispute = useCallback((paymentId, resolution = 'paid', financeUsername = 'finance') => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const target = prev.payments.find((p) => p.id === paymentId);
      if (!target) return prev;

      if (resolution === 'paid') {
        const req = prev.requests.find((r) => r.id === target.service_request_id);
        const worker = req ? prev.workers.find((w) => w.id === req.assigned_worker_id) : null;
        const alreadyHasDue = prev.workerDues.some((d) => d.payment_id === paymentId);

        const newDue =
          worker && !alreadyHasDue && target.method === 'cash'
            ? {
                id: uid('due'),
                payment_id: paymentId,
                service_request_id: target.service_request_id,
                worker_id: worker.id,
                amount_due: worker.worker_type === 'team' ? target.amount : target.commission_amount,
                due_type: worker.worker_type === 'team' ? 'team_100' : 'free_15',
                status: 'unpaid',
                settled_by: null,
                settled_at: null,
                created_at: nowIso,
              }
            : null;

        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  status: 'paid',
                  worker_cash_confirmed: true,
                  client_cash_confirmed: true,
                  dispute_note: `Resolved by ${financeUsername}`,
                  paid_at: nowIso,
                }
              : p
          ),
          workerDues: newDue ? [newDue, ...prev.workerDues] : prev.workerDues,
        };
      }

      return {
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId ? { ...p, status: 'pending', dispute_note: '' } : p
        ),
      };
    });
  }, []);

  const generateMonthlySalaries = useCallback((periodMonth) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => {
      const teamMembers = prev.workers.filter(
        (w) => w.worker_type === 'team' && w.is_verified && Number(w.monthly_salary) > 0
      );
      const newRows = teamMembers
        .filter(
          (w) =>
            !prev.payouts.some(
              (p) =>
                p.worker_id === w.id &&
                p.payout_type === 'monthly_salary' &&
                p.period_month === periodMonth
            )
        )
        .map((w) => ({
          id: uid('pout'),
          worker_id: w.id,
          payout_type: 'monthly_salary',
          amount: Number(w.monthly_salary),
          period_month: periodMonth,
          status: 'pending',
          processed_by: null,
          paid_at: null,
          created_at: nowIso,
        }));
      if (newRows.length === 0) return prev;
      return { ...prev, payouts: [...newRows, ...prev.payouts] };
    });
  }, []);

  const markPayoutPaid = useCallback((payoutId, financeUsername = 'finance') => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.id === payoutId
          ? { ...p, status: 'paid', processed_by: financeUsername, paid_at: nowIso }
          : p
      ),
    }));
  }, []);

  // ===== Aggregate Analytics =====
  const stats = useMemo(() => {
    const activeCategories = store.categories.filter((c) => c.is_active);
    const pendingWorkers = store.workers.filter((w) => w.verification_status === 'pending');
    const teamWorkers = store.workers.filter((w) => w.worker_type === 'team' && w.is_verified);
    const freelancers = store.workers.filter((w) => w.worker_type === 'freelancer' && w.is_verified);
    const timeoutAlerts = store.requests.filter(
      (r) =>
        ['open_for_bids', 'waiting_client_fallback'].includes(r.status) &&
        r.timeout_alert_at &&
        new Date(r.timeout_alert_at).getTime() <= nowTs
    );
    const disputedPayments = store.payments.filter((p) => p.status === 'disputed');
    const unpaidDues = store.workerDues.filter((d) => d.status === 'unpaid');
    const unpaidDuesTotal = unpaidDues.reduce((s, d) => s + (Number(d.amount_due) || 0), 0);
    const pendingPayouts = store.payouts.filter((p) => p.status === 'pending');
    const totalRevenue = store.payments
      .filter((p) => p.status === 'paid')
      .reduce((s, p) => s + (p.commission_rate > 0 ? Number(p.commission_amount) : Number(p.amount)), 0);
    const grossVolume = store.payments
      .filter((p) => p.status === 'paid')
      .reduce((s, p) => s + Number(p.amount || 0), 0);

    return {
      activeCategoriesCount: activeCategories.length,
      pendingWorkersCount: pendingWorkers.length,
      teamWorkersCount: teamWorkers.length,
      onlineTeamWorkersCount: teamWorkers.filter((w) => w.is_available).length,
      freelancersCount: freelancers.length,
      totalRequestsCount: store.requests.length,
      proRequestsCount: store.requests.filter((r) => r.tier === 'pro').length,
      freelancerRequestsCount: store.requests.filter((r) => r.tier === 'freelancer').length,
      timeoutAlertsCount: timeoutAlerts.length,
      disputedPaymentsCount: disputedPayments.length,
      unpaidDuesCount: unpaidDues.length,
      unpaidDuesTotal,
      pendingPayoutsCount: pendingPayouts.length,
      totalRevenue,
      grossVolume,
    };
  }, [store, nowTs]);

  const value = {
    ...store,
    stats,
    categoryById,
    workerById,
    getWorkerByUserId,
    getTodayTaskCount,
    decorateRequest,
    resetDemoData,
    // Client
    createServiceRequest,
    handleProFallback,
    cancelServiceRequest,
    acceptOffer,
    payOnline,
    clientConfirmCash,
    disputeCashPayment,
    submitReview,
    // Worker
    submitWorkerBio,
    toggleTeamAvailability,
    submitFreelancerOffer,
    rejectOpenRequestAsFreelancer,
    startTask,
    completeTask,
    workerConfirmCash,
    // Super Admin
    approveWorker,
    rejectWorker,
    createCategory,
    updateCategory,
    createStaffAccount,
    toggleStaffStatus,
    // Dispatcher
    dispatcherAssignWorker,
    simulateTimeoutAlert,
    // Finance Admin
    settleWorkerDue,
    resolveCashDispute,
    generateMonthlySalaries,
    markPayoutPaid,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within a PlatformProvider');
  return ctx;
}
