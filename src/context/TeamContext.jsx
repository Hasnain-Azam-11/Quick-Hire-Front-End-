import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useMarketplace } from './MarketplaceContext';
import { categoryLabel, todayISO } from '../constants/hiring';
import { autoMatchTeamWorkers, computePriceQuote } from '../api/teamRequests';

const TeamContext = createContext(null);

const STORAGE_KEY = 'quickhire_team_v1';

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function addDays(baseIso, offset) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function upcomingRange(startOffset, count) {
  const base = todayISO();
  return Array.from({ length: count }, (_, i) => addDays(base, startOffset + i));
}

function buildSeed() {
  const today = todayISO();
  const days0to14 = upcomingRange(0, 15);
  const days1to12 = upcomingRange(1, 12);
  const days0to10 = upcomingRange(0, 11);

  const teamMembers = [
    {
      id: 'tm-1',
      userId: 'tm-user-1',
      username: 'zainab_team',
      name: 'Zainab Tariq',
      phone: '0300-4411223',
      email: 'zainab.t@quickhire.pk',
      picture: null,
      city: 'Karachi',
      categories: ['Caregiving', 'Cleaning'],
      subcategories: ['Full-time Nanny', 'Hourly Babysitting', 'House Cleaning'],
      payModel: 'salary',
      monthlySalary: 42000,
      availableDates: days0to14,
      status: 'active',
      experience: 5,
      rating: 4.9,
      completedJobs: 38,
      verified: true,
      cnicMasked: '42101-****891-2',
      joinedAt: '2026-06-12T09:00:00Z',
    },
    {
      id: 'tm-2',
      userId: 'tm-user-2',
      username: 'amna_team',
      name: 'Amna Siddiqui',
      phone: '0321-8899112',
      email: 'amna.s@quickhire.pk',
      picture: null,
      city: 'Karachi',
      categories: ['Caregiving', 'Cooking'],
      subcategories: ['Newborn Care', 'Elderly Companionship', 'Daily Home Cook'],
      payModel: 'task',
      monthlySalary: null,
      availableDates: days0to14,
      status: 'active',
      experience: 4,
      rating: 4.8,
      completedJobs: 27,
      verified: true,
      cnicMasked: '42201-****342-6',
      joinedAt: '2026-07-04T10:30:00Z',
    },
    {
      id: 'tm-3',
      userId: 'tm-user-3',
      username: 'kamran_team',
      name: 'Kamran Malik',
      phone: '0333-5522119',
      email: 'kamran.m@quickhire.pk',
      picture: null,
      city: 'Karachi',
      categories: ['Handyman', 'Moving'],
      subcategories: ['Electrician', 'AC Repair', 'Plumber', 'House Shifting'],
      payModel: 'salary',
      monthlySalary: 48000,
      availableDates: days0to14,
      status: 'active',
      experience: 7,
      rating: 4.9,
      completedJobs: 64,
      verified: true,
      cnicMasked: '42101-****615-1',
      joinedAt: '2026-05-20T08:00:00Z',
    },
    {
      id: 'tm-4',
      userId: 'tm-user-4',
      username: 'waqas_team',
      name: 'Waqas Ahmed',
      phone: '0312-7744001',
      email: 'waqas.a@quickhire.pk',
      picture: null,
      city: 'Karachi',
      categories: ['Handyman', 'Cleaning'],
      subcategories: ['Electrician', 'Carpenter', 'Deep Cleaning'],
      payModel: 'task',
      monthlySalary: null,
      availableDates: days1to12,
      status: 'active',
      experience: 6,
      rating: 4.7,
      completedJobs: 41,
      verified: true,
      cnicMasked: '42301-****109-3',
      joinedAt: '2026-08-01T11:15:00Z',
    },
    {
      id: 'tm-5',
      userId: 'tm-user-5',
      username: 'shazia_team',
      name: 'Shazia Parveen',
      phone: '0301-9988221',
      email: 'shazia.p@quickhire.pk',
      picture: null,
      city: 'Lahore',
      categories: ['Cleaning', 'Cooking'],
      subcategories: ['House Cleaning', 'Deep Cleaning', 'Daily Home Cook'],
      payModel: 'salary',
      monthlySalary: 38000,
      availableDates: days0to14,
      status: 'active',
      experience: 6,
      rating: 4.9,
      completedJobs: 52,
      verified: true,
      cnicMasked: '35202-****412-8',
      joinedAt: '2026-06-01T09:00:00Z',
    },
    {
      id: 'tm-6',
      userId: 'tm-user-6',
      username: 'hamza_team',
      name: 'Hamza Javed',
      phone: '0345-6633110',
      email: 'hamza.j@quickhire.pk',
      picture: null,
      city: 'Lahore',
      categories: ['Event Staffing', 'Driving'],
      subcategories: ['Waiters', 'Ushers', 'Setup Crew', 'Personal Driver'],
      payModel: 'task',
      monthlySalary: null,
      availableDates: days0to14,
      status: 'active',
      experience: 4,
      rating: 4.8,
      completedJobs: 33,
      verified: true,
      cnicMasked: '35201-****784-5',
      joinedAt: '2026-07-18T14:00:00Z',
    },
    {
      id: 'tm-7',
      userId: 'tm-user-7',
      username: 'imran_team',
      name: 'Imran Qureshi',
      phone: '0302-1199443',
      email: 'imran.q@quickhire.pk',
      picture: null,
      city: 'Lahore',
      categories: ['Event Staffing', 'Cleaning', 'Driving'],
      subcategories: ['Ushers', 'Setup Crew', 'House Cleaning', 'Airport Transfers'],
      payModel: 'salary',
      monthlySalary: 40000,
      availableDates: days0to10,
      status: 'active',
      experience: 5,
      rating: 4.8,
      completedJobs: 29,
      verified: true,
      cnicMasked: '35202-****223-1',
      joinedAt: '2026-08-15T10:00:00Z',
    },
    {
      id: 'tm-8',
      userId: 'tm-user-8',
      username: 'rubina_team',
      name: 'Rubina Kausar',
      phone: '0315-8833224',
      email: 'rubina.k@quickhire.pk',
      picture: null,
      city: 'Islamabad',
      categories: ['Cooking', 'Caregiving', 'Cleaning'],
      subcategories: ['Daily Home Cook', 'Event Catering', 'Full-time Nanny', 'House Cleaning'],
      payModel: 'salary',
      monthlySalary: 44000,
      availableDates: days0to14,
      status: 'active',
      experience: 7,
      rating: 5.0,
      completedJobs: 46,
      verified: true,
      cnicMasked: '61101-****540-4',
      joinedAt: '2026-05-10T09:00:00Z',
    },
    {
      id: 'tm-9',
      userId: 'tm-user-9',
      username: 'usman_team',
      name: 'Usman Shahzad',
      phone: '0334-4477889',
      email: 'usman.s@quickhire.pk',
      picture: null,
      city: 'Islamabad',
      categories: ['Handyman', 'Driving', 'Security'],
      subcategories: ['Electrician', 'Plumber', 'Personal Driver', 'Guard Services'],
      payModel: 'task',
      monthlySalary: null,
      availableDates: days0to14,
      status: 'active',
      experience: 8,
      rating: 4.7,
      completedJobs: 35,
      verified: true,
      cnicMasked: '61101-****912-7',
      joinedAt: '2026-07-25T12:00:00Z',
    },
  ];

  const teamApplications = [
    {
      id: 'app-1',
      userId: 'applicant-1',
      username: 'sana_khalid',
      name: 'Sana Khalid',
      phone: '0322-6655441',
      email: 'sana.khalid@example.com',
      city: 'Lahore',
      cnic: '35202-4455667-2',
      age: 27,
      experience: 4,
      categories: ['Caregiving', 'Tutoring'],
      subcategories: ['Full-time Nanny', 'After-School Care', 'School Subjects'],
      payModel: 'salary',
      expectedSalary: 40000,
      availableDates: upcomingRange(1, 10),
      bio: 'Montessori-trained caregiver and after-school tutor with 4 years of family references in DHA Lahore.',
      status: 'pending',
      adminNote: '',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      reviewedAt: null,
    },
    {
      id: 'app-2',
      userId: 'applicant-2',
      username: 'faisal_elec',
      name: 'Faisal Nadeem',
      phone: '0300-7788992',
      email: 'faisal.nadeem@example.com',
      city: 'Karachi',
      cnic: '42101-7788991-1',
      age: 31,
      experience: 6,
      categories: ['Handyman'],
      subcategories: ['Electrician', 'AC Repair'],
      payModel: 'task',
      expectedSalary: null,
      availableDates: upcomingRange(2, 12),
      bio: 'Certified inverter AC technician and residential electrician. Owns complete diagnostic toolkit.',
      status: 'pending',
      adminNote: '',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      reviewedAt: null,
    },
    {
      id: 'app-3',
      userId: 'applicant-3',
      username: 'mehwish_b',
      name: 'Mehwish Butt',
      phone: '0331-2233445',
      email: 'mehwish.b@example.com',
      city: 'Islamabad',
      cnic: '61101-1122334-6',
      age: 29,
      experience: 5,
      categories: ['Beauty'],
      subcategories: ['Salon at Home', 'Bridal Makeup'],
      payModel: 'task',
      expectedSalary: null,
      availableDates: upcomingRange(3, 7),
      bio: 'Experienced home beautician specializing in party makeup and skin care.',
      status: 'rejected',
      adminNote: 'Our Islamabad Beauty team roster is full this month. You can still work as an independent worker on QuickHire!',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
  ];

  const pricingRules = [
    // Cleaning
    { id: 'pr-1', category: 'Cleaning', service: 'House Cleaning', durationUnit: 'flat', clientPrice: 2800, notes: 'Standard 3-bedroom home cleaning', updatedAt: '2026-11-20T10:00:00Z' },
    { id: 'pr-2', category: 'Cleaning', service: 'Deep Cleaning', durationUnit: 'flat', clientPrice: 5500, notes: 'Full kitchen, bathrooms & floors', updatedAt: '2026-11-20T10:00:00Z' },
    { id: 'pr-3', category: 'Cleaning', service: '', durationUnit: 'day', clientPrice: 2500, notes: 'Category default daily rate', updatedAt: '2026-11-20T10:00:00Z' },
    { id: 'pr-4', category: 'Cleaning', service: '', durationUnit: 'month', clientPrice: 28000, notes: 'Monthly dedicated cleaner', updatedAt: '2026-11-20T10:00:00Z' },
    // Caregiving
    { id: 'pr-5', category: 'Caregiving', service: 'Full-time Nanny', durationUnit: 'month', clientPrice: 45000, notes: 'Full-time vetted nanny', updatedAt: '2026-11-21T10:00:00Z' },
    { id: 'pr-6', category: 'Caregiving', service: 'Hourly Babysitting', durationUnit: 'hour', clientPrice: 900, notes: 'Minimum 2 hours recommended', updatedAt: '2026-11-21T10:00:00Z' },
    { id: 'pr-7', category: 'Caregiving', service: '', durationUnit: 'day', clientPrice: 3000, notes: 'Standard daily caregiving shift', updatedAt: '2026-11-21T10:00:00Z' },
    { id: 'pr-8', category: 'Caregiving', service: '', durationUnit: 'flat', clientPrice: 3000, notes: 'One-off session', updatedAt: '2026-11-21T10:00:00Z' },
    // Handyman
    { id: 'pr-9', category: 'Handyman', service: 'Electrician', durationUnit: 'flat', clientPrice: 2000, notes: 'Standard electrical visit', updatedAt: '2026-11-22T10:00:00Z' },
    { id: 'pr-10', category: 'Handyman', service: 'AC Repair', durationUnit: 'flat', clientPrice: 2800, notes: 'AC servicing & inspection', updatedAt: '2026-11-22T10:00:00Z' },
    { id: 'pr-11', category: 'Handyman', service: 'Plumber', durationUnit: 'flat', clientPrice: 1800, notes: 'Standard plumbing fix', updatedAt: '2026-11-22T10:00:00Z' },
    { id: 'pr-12', category: 'Handyman', service: '', durationUnit: 'day', clientPrice: 3500, notes: 'Full-day handyman', updatedAt: '2026-11-22T10:00:00Z' },
    // Cooking
    { id: 'pr-13', category: 'Cooking', service: 'Daily Home Cook', durationUnit: 'day', clientPrice: 2200, notes: 'Two home meals prepared', updatedAt: '2026-11-22T10:00:00Z' },
    { id: 'pr-14', category: 'Cooking', service: 'Daily Home Cook', durationUnit: 'month', clientPrice: 32000, notes: 'Monthly home cook', updatedAt: '2026-11-22T10:00:00Z' },
    { id: 'pr-15', category: 'Cooking', service: 'Event Catering', durationUnit: 'flat', clientPrice: 6500, notes: 'Per-event chef support', updatedAt: '2026-11-22T10:00:00Z' },
    // Event Staffing
    { id: 'pr-16', category: 'Event Staffing', service: 'Waiters', durationUnit: 'flat', clientPrice: 3800, notes: 'Single event shift (up to 6 hrs)', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-17', category: 'Event Staffing', service: 'Ushers', durationUnit: 'flat', clientPrice: 3500, notes: 'Guest reception & coordination', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-18', category: 'Event Staffing', service: '', durationUnit: 'day', clientPrice: 3800, notes: 'Default per-event staff rate', updatedAt: '2026-11-24T10:00:00Z' },
    // Driving
    { id: 'pr-19', category: 'Driving', service: 'Personal Driver', durationUnit: 'day', clientPrice: 3000, notes: 'Up to 10 hours in-city', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-20', category: 'Driving', service: 'Personal Driver', durationUnit: 'month', clientPrice: 42000, notes: 'Monthly dedicated driver', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-21', category: 'Driving', service: 'Airport Transfers', durationUnit: 'flat', clientPrice: 2500, notes: 'Pickup / drop-off trip', updatedAt: '2026-11-24T10:00:00Z' },
    // Moving, Security, Tutoring, Beauty, Construction, Gardening defaults
    { id: 'pr-22', category: 'Moving', service: '', durationUnit: 'flat', clientPrice: 6000, notes: 'Standard shifting crew', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-23', category: 'Security', service: '', durationUnit: 'day', clientPrice: 3200, notes: '12-hour shift guard', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-24', category: 'Tutoring', service: '', durationUnit: 'flat', clientPrice: 1500, notes: 'Per home tutoring session', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-25', category: 'Beauty', service: 'Salon at Home', durationUnit: 'flat', clientPrice: 4000, notes: 'At-home beauty session', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-26', category: 'Construction', service: '', durationUnit: 'day', clientPrice: 3500, notes: 'Skilled daily technician', updatedAt: '2026-11-24T10:00:00Z' },
    { id: 'pr-27', category: 'Gardening', service: '', durationUnit: 'flat', clientPrice: 2200, notes: 'Lawn & garden maintenance', updatedAt: '2026-11-24T10:00:00Z' },
  ];

  const teamRequests = [
    {
      id: 'tr-1001',
      clientId: 'seed-c1',
      clientName: 'Sadia Malik',
      title: 'Deep Kitchen & Apartment Cleaning',
      category: 'Cleaning',
      service: 'Deep Cleaning',
      services: ['Deep Cleaning'],
      description: '3-bedroom apartment in Gulberg needs full kitchen grease clean, 2 bathrooms, and floor mopping before guests arrive.',
      city: 'Lahore',
      area: 'Gulberg III',
      durationType: 'task',
      durationCount: 1,
      durationUnit: 'flat',
      startDate: addDays(today, 2),
      unitPrice: 5500,
      fixedPrice: 5500,
      status: 'assigned',
      primaryWorkerId: 'tm-5',
      primaryWorkerName: 'Shazia Parveen',
      primaryWorkerAvatar: null,
      primaryWorkerPayModel: 'salary',
      backupWorkerId: 'tm-7',
      backupWorkerName: 'Imran Qureshi',
      backupSwapped: false,
      originalPrimaryWorkerId: null,
      originalPrimaryWorkerName: '',
      taskPay: null,
      marketplaceJobId: null,
      waitingInAdminQueue: false,
      queueExpiresAt: null,
      review: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
      id: 'tr-1002',
      clientId: 'seed-c2',
      clientName: 'Usman Farooq',
      title: 'AC Servicing & Wiring Inspection',
      category: 'Handyman',
      service: 'AC Repair',
      services: ['AC Repair', 'Electrician'],
      description: '2 split inverter ACs need gas check and wash, plus one bedroom socket replacement.',
      city: 'Karachi',
      area: 'DHA Phase 6',
      durationType: 'task',
      durationCount: 1,
      durationUnit: 'flat',
      startDate: addDays(today, 1),
      unitPrice: 2800,
      fixedPrice: 2800,
      status: 'in_progress',
      primaryWorkerId: 'tm-4',
      primaryWorkerName: 'Waqas Ahmed',
      primaryWorkerAvatar: null,
      primaryWorkerPayModel: 'task',
      backupWorkerId: 'tm-3',
      backupWorkerName: 'Kamran Malik',
      backupSwapped: false,
      originalPrimaryWorkerId: null,
      originalPrimaryWorkerName: '',
      taskPay: 1900,
      marketplaceJobId: null,
      waitingInAdminQueue: false,
      queueExpiresAt: null,
      review: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: 'tr-1003',
      clientId: 'seed-c3',
      clientName: 'Ayesha Rehman',
      title: 'Family Dinner Event Waiter',
      category: 'Event Staffing',
      service: 'Waiters',
      services: ['Waiters'],
      description: 'Formal dinner for 45 guests at home lawn. Need uniformed waiter for serving & table reset from 6 PM to 11 PM.',
      city: 'Lahore',
      area: 'Model Town',
      durationType: 'event',
      durationCount: 1,
      durationUnit: 'flat',
      startDate: addDays(today, -2),
      unitPrice: 3800,
      fixedPrice: 3800,
      status: 'completed',
      primaryWorkerId: 'tm-7',
      primaryWorkerName: 'Imran Qureshi',
      primaryWorkerAvatar: null,
      primaryWorkerPayModel: 'salary',
      backupWorkerId: null,
      backupWorkerName: '',
      backupSwapped: true,
      originalPrimaryWorkerId: 'tm-6',
      originalPrimaryWorkerName: 'Hamza Javed',
      taskPay: null,
      marketplaceJobId: null,
      waitingInAdminQueue: false,
      queueExpiresAt: null,
      review: {
        rating: 5,
        comment: 'Backup arrived on time and handled the whole evening effortlessly!',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    },
    {
      id: 'tr-1004',
      clientId: 'seed-c4',
      clientName: 'Bilal Hassan',
      title: 'Full-House Lawn & Landscaping Refresh',
      category: 'Gardening',
      service: 'Landscaping',
      services: ['Landscaping', 'Lawn Mowing'],
      description: '1 kanal garden needs grass trimming, hedge shaping, and seasonal flower beds.',
      city: 'Multan',
      area: 'Cantt',
      durationType: 'task',
      durationCount: 1,
      durationUnit: 'flat',
      startDate: addDays(today, 3),
      unitPrice: 2200,
      fixedPrice: 2200,
      status: 'no_team_available',
      primaryWorkerId: null,
      primaryWorkerName: '',
      primaryWorkerAvatar: null,
      primaryWorkerPayModel: null,
      backupWorkerId: null,
      backupWorkerName: '',
      backupSwapped: false,
      originalPrimaryWorkerId: null,
      originalPrimaryWorkerName: '',
      taskPay: null,
      marketplaceJobId: null,
      waitingInAdminQueue: true,
      queueExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 20).toISOString(),
      review: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: 'tr-1005',
      clientId: 'seed-c5',
      clientName: 'Hira Naveed',
      title: 'Bridal Makeup Artist at Home',
      category: 'Beauty',
      service: 'Bridal Makeup',
      services: ['Bridal Makeup'],
      description: 'Nikah morning look at home in F-7 Islamabad, need makeup & dupatta setting by 10 AM.',
      city: 'Islamabad',
      area: 'Sector F-7',
      durationType: 'session',
      durationCount: 1,
      durationUnit: 'flat',
      startDate: addDays(today, 5),
      unitPrice: 4000,
      fixedPrice: 4000,
      status: 'escalated',
      primaryWorkerId: null,
      primaryWorkerName: '',
      primaryWorkerAvatar: null,
      primaryWorkerPayModel: null,
      backupWorkerId: null,
      backupWorkerName: '',
      backupSwapped: false,
      originalPrimaryWorkerId: null,
      originalPrimaryWorkerName: '',
      taskPay: null,
      marketplaceJobId: 'mkt-demo-1',
      waitingInAdminQueue: false,
      queueExpiresAt: null,
      review: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    },
    {
      id: 'tr-1006',
      clientId: 'seed-c6',
      clientName: 'Noman Sheikh',
      title: 'Weekend Babysitter & Newborn Support',
      category: 'Caregiving',
      service: 'Newborn Care',
      services: ['Newborn Care'],
      description: 'Need an experienced female caregiver for our 4-month-old baby for 2 days while parents attend family events.',
      city: 'Karachi',
      area: 'Clifton Block 5',
      durationType: 'day',
      durationCount: 2,
      durationUnit: 'day',
      startDate: addDays(today, 3),
      unitPrice: 3000,
      fixedPrice: 6000,
      status: 'completed',
      primaryWorkerId: 'tm-1',
      primaryWorkerName: 'Zainab Tariq',
      primaryWorkerAvatar: null,
      primaryWorkerPayModel: 'salary',
      backupWorkerId: 'tm-2',
      backupWorkerName: 'Amna Siddiqui',
      backupSwapped: false,
      originalPrimaryWorkerId: null,
      originalPrimaryWorkerName: '',
      taskPay: null,
      marketplaceJobId: null,
      waitingInAdminQueue: false,
      queueExpiresAt: null,
      review: {
        rating: 5,
        comment: 'Zainab was wonderful and so calm with our newborn.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
    },
  ];

  const penalties = [
    {
      id: 'pen-1',
      workerId: 'tm-6',
      workerName: 'Hamza Javed',
      requestId: 'tr-1003',
      requestTitle: 'Family Dinner Event Waiter',
      reason: 'No-show on confirmed available date without 24h notice; backup worker Imran Qureshi dispatched.',
      amount: 1000,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
      createdBy: 'Admin',
    },
  ];

  return {
    teamMembers,
    teamApplications,
    pricingRules,
    teamRequests,
    penalties,
    // Tracks userIds who opted to switch to independent (third-party) worker mode
    independentUserIds: [],
  };
}

function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      saved &&
      Array.isArray(saved.teamMembers) &&
      Array.isArray(saved.teamApplications) &&
      Array.isArray(saved.pricingRules) &&
      Array.isArray(saved.teamRequests) &&
      Array.isArray(saved.penalties)
    ) {
      return {
        independentUserIds: [],
        ...saved,
      };
    }
  } catch (e) {
    console.error('Error loading team store from localStorage:', e);
  }
  return buildSeed();
}

export function TeamProvider({ children }) {
  const { user, addRole } = useAuth();
  const { createJob, myJobs, openJobs } = useMarketplace();
  const [store, setStore] = useState(loadStore);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error('Error saving team store to localStorage:', e);
    }
  }, [store]);

  // ===== Pricing =====
  const getPriceQuote = useCallback(
    (params) => computePriceQuote(store.pricingRules, params),
    [store.pricingRules]
  );

  const upsertPricingRule = useCallback((rule) => {
    const now = new Date().toISOString();
    setStore((prev) => {
      const normalized = {
        id: rule.id || uid('pr'),
        category: categoryLabel(rule.category),
        service: String(rule.service || '').trim(),
        durationUnit: rule.durationUnit || 'day',
        clientPrice: Number(rule.clientPrice) || 0,
        notes: String(rule.notes || '').trim(),
        updatedAt: now,
      };
      const exists = prev.pricingRules.some((r) => r.id === normalized.id);
      return {
        ...prev,
        pricingRules: exists
          ? prev.pricingRules.map((r) => (r.id === normalized.id ? normalized : r))
          : [normalized, ...prev.pricingRules],
      };
    });
  }, []);

  const deletePricingRule = useCallback((ruleId) => {
    setStore((prev) => ({
      ...prev,
      pricingRules: prev.pricingRules.filter((r) => r.id !== ruleId),
    }));
  }, []);

  // ===== Team Applications =====
  const submitTeamApplication = useCallback(
    (form) => {
      const app = {
        id: uid('app'),
        userId: user?.id ? String(user.id) : uid('u'),
        username: user?.username || '',
        name: String(form.name || user?.name || 'Applicant').trim(),
        phone: String(form.phone || user?.phone || '').trim(),
        email: String(form.email || user?.email || '').trim(),
        city: form.city || user?.city || 'Karachi',
        cnic: String(form.cnic || '').trim(),
        age: form.age ? Number(form.age) : null,
        experience: Number(form.experience) || 0,
        categories: (form.categories || []).map(categoryLabel),
        subcategories: form.subcategories || [],
        payModel: form.payModel === 'task' ? 'task' : 'salary',
        expectedSalary: form.payModel === 'salary' && form.expectedSalary ? Number(form.expectedSalary) : null,
        availableDates: Array.isArray(form.availableDates) ? [...form.availableDates].sort() : [],
        bio: String(form.bio || '').trim(),
        status: 'pending',
        adminNote: '',
        createdAt: new Date().toISOString(),
        reviewedAt: null,
      };

      setStore((prev) => ({
        ...prev,
        teamApplications: [app, ...prev.teamApplications],
      }));
      if (user) {
        addRole('worker');
      }
      return app;
    },
    [user, addRole]
  );

  const approveTeamApplication = useCallback((appId, { payModel, monthlySalary, adminNote = '' } = {}) => {
    setStore((prev) => {
      const app = prev.teamApplications.find((a) => a.id === appId);
      if (!app) return prev;
      const now = new Date().toISOString();
      const resolvedPayModel = payModel || app.payModel || 'salary';
      const resolvedSalary =
        resolvedPayModel === 'salary' ? Number(monthlySalary ?? app.expectedSalary ?? 38000) : null;

      const cnicMasked = app.cnic
        ? `${app.cnic.slice(0, 5)}-****${app.cnic.slice(-5)}`
        : '';

      const existingMember = prev.teamMembers.find(
        (m) => (app.userId && m.userId === app.userId) || (app.username && m.username === app.username)
      );

      const newMember = {
        id: existingMember?.id || uid('tm'),
        userId: app.userId,
        username: app.username,
        name: app.name,
        phone: app.phone,
        email: app.email,
        picture: null,
        city: app.city,
        categories: app.categories.length ? app.categories : ['Cleaning'],
        subcategories: app.subcategories || [],
        payModel: resolvedPayModel,
        monthlySalary: resolvedSalary,
        availableDates: app.availableDates.length ? app.availableDates : upcomingRange(1, 7),
        status: 'active',
        experience: app.experience || 0,
        rating: existingMember?.rating ?? 5.0,
        completedJobs: existingMember?.completedJobs ?? 0,
        verified: true,
        cnicMasked,
        joinedAt: existingMember?.joinedAt || now,
      };

      return {
        ...prev,
        teamApplications: prev.teamApplications.map((a) =>
          a.id === appId
            ? { ...a, status: 'approved', payModel: resolvedPayModel, adminNote, reviewedAt: now }
            : a
        ),
        teamMembers: existingMember
          ? prev.teamMembers.map((m) => (m.id === existingMember.id ? newMember : m))
          : [newMember, ...prev.teamMembers],
        independentUserIds: prev.independentUserIds.filter((id) => id !== app.userId),
      };
    });
  }, []);

  const rejectTeamApplication = useCallback((appId, adminNote = '') => {
    const now = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      teamApplications: prev.teamApplications.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'rejected',
              adminNote:
                adminNote.trim() ||
                'Our QuickHire Team roster is full in your category right now. You can still work as an independent worker on QuickHire.',
              reviewedAt: now,
            }
          : a
      ),
    }));
  }, []);

  const switchToIndependentMode = useCallback(() => {
    if (!user?.id) return;
    setStore((prev) => ({
      ...prev,
      independentUserIds: Array.from(new Set([...prev.independentUserIds, String(user.id)])),
    }));
    addRole('worker');
  }, [user, addRole]);

  // ===== Team Members (Admin CRUD & Worker Availability) =====
  const addTeamMember = useCallback((memberForm) => {
    const member = {
      id: uid('tm'),
      userId: memberForm.userId || uid('tm-user'),
      username: memberForm.username || String(memberForm.name || 'worker').toLowerCase().replace(/\s+/g, '_'),
      name: String(memberForm.name || '').trim(),
      phone: String(memberForm.phone || '').trim(),
      email: String(memberForm.email || '').trim(),
      picture: null,
      city: memberForm.city || 'Karachi',
      categories: (memberForm.categories || []).map(categoryLabel),
      subcategories: memberForm.subcategories || [],
      payModel: memberForm.payModel === 'task' ? 'task' : 'salary',
      monthlySalary: memberForm.payModel === 'salary' ? Number(memberForm.monthlySalary) || 38000 : null,
      availableDates:
        Array.isArray(memberForm.availableDates) && memberForm.availableDates.length
          ? [...memberForm.availableDates].sort()
          : upcomingRange(0, 10),
      status: memberForm.status || 'active',
      experience: Number(memberForm.experience) || 1,
      rating: 5.0,
      completedJobs: 0,
      verified: true,
      cnicMasked: memberForm.cnic ? `${memberForm.cnic.slice(0, 5)}-****${memberForm.cnic.slice(-5)}` : '',
      joinedAt: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      teamMembers: [member, ...prev.teamMembers],
    }));
    return member;
  }, []);

  const updateTeamMember = useCallback((memberId, patch) => {
    setStore((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === memberId
          ? {
              ...m,
              ...patch,
              categories: patch.categories ? patch.categories.map(categoryLabel) : m.categories,
              availableDates: patch.availableDates ? [...patch.availableDates].sort() : m.availableDates,
            }
          : m
      ),
    }));
  }, []);

  const removeTeamMember = useCallback((memberId) => {
    setStore((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.filter((m) => m.id !== memberId),
    }));
  }, []);

  const updateMemberAvailability = useCallback((memberId, dates) => {
    const sorted = Array.from(new Set(dates)).sort();
    setStore((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === memberId ? { ...m, availableDates: sorted } : m
      ),
    }));
  }, []);

  // ===== Client Team Requests & Auto-Matching =====
  const createTeamRequest = useCallback(
    (form) => {
      const cat = categoryLabel(form.category);
      const services = Array.isArray(form.services)
        ? form.services
        : form.service
        ? [form.service]
        : [];
      const primaryService = form.service || services[0] || '';
      const quote = computePriceQuote(store.pricingRules, {
        category: cat,
        service: primaryService,
        durationType: form.durationType || 'day',
        durationCount: form.durationCount || 1,
      });

      const match = autoMatchTeamWorkers({
        teamMembers: store.teamMembers,
        teamRequests: store.teamRequests,
        penalties: store.penalties,
        category: cat,
        city: form.city,
        startDate: form.startDate,
      });

      const now = new Date().toISOString();
      const title =
        String(form.title || '').trim() ||
        (services.length ? `${services.join(' / ')} — ${cat}` : `${cat} Help Needed`);

      const created = {
        id: uid('tr'),
        clientId: user?.id ? String(user.id) : 'guest-client',
        clientName: user?.name || user?.username || 'Client',
        title,
        category: cat,
        service: primaryService,
        services,
        description: String(form.description || '').trim(),
        city: form.city || '',
        area: String(form.area || '').trim(),
        durationType: form.durationType || 'day',
        durationCount: Number(form.durationCount) || 1,
        durationUnit: quote.unit,
        startDate: form.startDate || todayISO(),
        unitPrice: quote.unitPrice,
        fixedPrice: quote.total,
        status: match.primary ? 'assigned' : 'no_team_available',
        primaryWorkerId: match.primary?.id || null,
        primaryWorkerName: match.primary?.name || '',
        primaryWorkerAvatar: match.primary?.picture || null,
        primaryWorkerPayModel: match.primary?.payModel || null,
        backupWorkerId: match.backup?.id || null,
        backupWorkerName: match.backup?.name || '',
        backupSwapped: false,
        originalPrimaryWorkerId: null,
        originalPrimaryWorkerName: '',
        taskPay: match.primary?.payModel === 'task' ? Math.round((quote.total * 0.7) / 100) * 100 : null,
        marketplaceJobId: null,
        waitingInAdminQueue: false,
        queueExpiresAt: null,
        review: null,
        createdAt: now,
        updatedAt: now,
      };

      setStore((prev) => ({
        ...prev,
        teamRequests: [created, ...prev.teamRequests],
      }));

      return created;
    },
    [store.pricingRules, store.teamMembers, store.teamRequests, store.penalties, user]
  );

  // Client chooses "Look at outside workers" -> escalates request & creates open marketplace JobPost.
  const escalateRequestToMarketplace = useCallback(
    async (requestId) => {
      const target = store.teamRequests.find((r) => r.id === requestId);
      if (!target) return null;

      let marketplaceJobId = target.marketplaceJobId || `mkt-${requestId}`;
      try {
        if (user) {
          const createdJob = await createJob({
            title: target.title,
            category: target.category,
            services: target.services,
            description: target.description,
            city: target.city,
            area: target.area,
            durationType: target.durationType,
            durationCount: target.durationCount,
            durationUnit: target.durationUnit,
            startDate: target.startDate,
          });
          if (createdJob?.id != null) {
            marketplaceJobId = createdJob.id;
          }
        }
      } catch {
        // Offline / no Django server running: keep local escalated state so the full UI flow still works.
      }

      const now = new Date().toISOString();
      setStore((prev) => ({
        ...prev,
        teamRequests: prev.teamRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'escalated',
                marketplaceJobId,
                waitingInAdminQueue: false,
                queueExpiresAt: null,
                updatedAt: now,
              }
            : r
        ),
      }));

      return { requestId, marketplaceJobId };
    },
    [store.teamRequests, user, createJob]
  );

  // Client declines outside workers -> stays in admin queue for 24h in case a team worker frees up.
  const holdRequestInAdminQueue = useCallback((requestId) => {
    const now = new Date();
    const expires = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    setStore((prev) => ({
      ...prev,
      teamRequests: prev.teamRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              waitingInAdminQueue: true,
              queueExpiresAt: expires,
              updatedAt: now.toISOString(),
            }
          : r
      ),
    }));
  }, []);

  const cancelTeamRequest = useCallback((requestId) => {
    const now = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      teamRequests: prev.teamRequests.map((r) =>
        r.id === requestId
          ? { ...r, status: 'cancelled', waitingInAdminQueue: false, updatedAt: now }
          : r
      ),
    }));
  }, []);

  const reviewTeamRequest = useCallback((requestId, { rating, comment }) => {
    const now = new Date().toISOString();
    setStore((prev) => {
      const target = prev.teamRequests.find((r) => r.id === requestId);
      if (!target) return prev;
      const numericRating = Number(rating) || 5;
      return {
        ...prev,
        teamRequests: prev.teamRequests.map((r) =>
          r.id === requestId
            ? { ...r, review: { rating: numericRating, comment: comment.trim(), createdAt: now }, updatedAt: now }
            : r
        ),
        teamMembers: target.primaryWorkerId
          ? prev.teamMembers.map((m) => {
              if (m.id !== target.primaryWorkerId) return m;
              const nextCompleted = Math.max(1, m.completedJobs);
              const nextRating =
                Math.round(((m.rating * nextCompleted + numericRating) / (nextCompleted + 1)) * 10) / 10;
              return { ...m, rating: nextRating };
            })
          : prev.teamMembers,
      };
    });
  }, []);

  // ===== Worker Assignment Lifecycle =====
  const updateAssignmentStatus = useCallback((requestId, nextStatus) => {
    const now = new Date().toISOString();
    setStore((prev) => {
      const target = prev.teamRequests.find((r) => r.id === requestId);
      if (!target) return prev;
      const completedIncrement = nextStatus === 'completed' && target.status !== 'completed' ? 1 : 0;
      return {
        ...prev,
        teamRequests: prev.teamRequests.map((r) =>
          r.id === requestId ? { ...r, status: nextStatus, updatedAt: now } : r
        ),
        teamMembers:
          completedIncrement && target.primaryWorkerId
            ? prev.teamMembers.map((m) =>
                m.id === target.primaryWorkerId ? { ...m, completedJobs: (m.completedJobs || 0) + 1 } : m
              )
            : prev.teamMembers,
      };
    });
  }, []);

  // ===== Admin Request Overrides, Task Pay, No-Show Swap & Penalties =====
  const adminUpdateRequest = useCallback((requestId, { primaryWorkerId, backupWorkerId, taskPay, status }) => {
    const now = new Date().toISOString();
    setStore((prev) => {
      const primary = primaryWorkerId ? prev.teamMembers.find((m) => m.id === primaryWorkerId) : null;
      const backup = backupWorkerId ? prev.teamMembers.find((m) => m.id === backupWorkerId) : null;
      return {
        ...prev,
        teamRequests: prev.teamRequests.map((r) => {
          if (r.id !== requestId) return r;
          const nextPrimaryId = primaryWorkerId !== undefined ? primaryWorkerId || null : r.primaryWorkerId;
          const nextPrimary = primaryWorkerId !== undefined ? primary : prev.teamMembers.find((m) => m.id === r.primaryWorkerId);
          const nextBackupId = backupWorkerId !== undefined ? backupWorkerId || null : r.backupWorkerId;
          const nextBackup = backupWorkerId !== undefined ? backup : prev.teamMembers.find((m) => m.id === r.backupWorkerId);

          let nextStatus = status || r.status;
          if (!status && nextPrimaryId && ['no_team_available', 'pending_match'].includes(r.status)) {
            nextStatus = 'assigned';
          }

          return {
            ...r,
            primaryWorkerId: nextPrimaryId,
            primaryWorkerName: nextPrimary?.name || '',
            primaryWorkerAvatar: nextPrimary?.picture || null,
            primaryWorkerPayModel: nextPrimary?.payModel || null,
            backupWorkerId: nextBackupId === nextPrimaryId ? null : nextBackupId,
            backupWorkerName: nextBackupId === nextPrimaryId ? '' : nextBackup?.name || '',
            taskPay: taskPay !== undefined ? (taskPay === '' || taskPay == null ? null : Number(taskPay)) : r.taskPay,
            status: nextStatus,
            waitingInAdminQueue: nextStatus === 'assigned' ? false : r.waitingInAdminQueue,
            updatedAt: now,
          };
        }),
      };
    });
  }, []);

  const markWorkerNoShow = useCallback((requestId, { reason, penaltyAmount, replacementWorkerId }) => {
    const now = new Date().toISOString();
    setStore((prev) => {
      const req = prev.teamRequests.find((r) => r.id === requestId);
      if (!req || !req.primaryWorkerId) return prev;

      const absentId = req.primaryWorkerId;
      const absentName = req.primaryWorkerName;

      // Pick backup worker by default, or explicit replacement, or next auto-matched worker.
      let replacement =
        (replacementWorkerId && prev.teamMembers.find((m) => m.id === replacementWorkerId)) ||
        (req.backupWorkerId && prev.teamMembers.find((m) => m.id === req.backupWorkerId)) ||
        null;

      if (!replacement) {
        const rematch = autoMatchTeamWorkers({
          teamMembers: prev.teamMembers,
          teamRequests: prev.teamRequests,
          penalties: prev.penalties,
          category: req.category,
          city: req.city,
          startDate: req.startDate,
          excludeWorkerIds: [absentId],
        });
        replacement = rematch.primary;
      }

      const penalty = {
        id: uid('pen'),
        workerId: absentId,
        workerName: absentName,
        requestId: req.id,
        requestTitle: req.title,
        reason: String(reason || 'No-show on assigned date').trim(),
        amount: Number(penaltyAmount) || 0,
        createdAt: now,
        createdBy: 'Admin',
      };

      return {
        ...prev,
        penalties: [penalty, ...prev.penalties],
        teamRequests: prev.teamRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                originalPrimaryWorkerId: absentId,
                originalPrimaryWorkerName: absentName,
                primaryWorkerId: replacement?.id || null,
                primaryWorkerName: replacement?.name || '',
                primaryWorkerAvatar: replacement?.picture || null,
                primaryWorkerPayModel: replacement?.payModel || null,
                backupWorkerId: null,
                backupWorkerName: '',
                backupSwapped: Boolean(replacement),
                status: replacement ? 'assigned' : 'no_team_available',
                updatedAt: now,
              }
            : r
        ),
      };
    });
  }, []);

  const recordPenalty = useCallback(({ workerId, workerName, requestId = null, requestTitle = '', reason, amount }) => {
    const penalty = {
      id: uid('pen'),
      workerId,
      workerName,
      requestId,
      requestTitle,
      reason: String(reason || 'Policy violation').trim(),
      amount: Number(amount) || 0,
      createdAt: new Date().toISOString(),
      createdBy: 'Admin',
    };
    setStore((prev) => ({
      ...prev,
      penalties: [penalty, ...prev.penalties],
    }));
    return penalty;
  }, []);

  // ===== Derived views & stats =====
  const derived = useMemo(() => {
    const userId = user?.id != null ? String(user.id) : null;
    const username = user?.username || '';

    const myTeamMember =
      userId || username
        ? store.teamMembers.find(
            (m) => (userId && String(m.userId) === userId) || (username && m.username === username)
          ) || null
        : null;

    const myTeamApplication =
      userId || username
        ? store.teamApplications.find(
            (a) => (userId && String(a.userId) === userId) || (username && a.username === username)
          ) || null
        : null;

    const isTeamMember = Boolean(myTeamMember && myTeamMember.status === 'active');
    const isIndependentOptedIn = Boolean(userId && store.independentUserIds.includes(userId));
    const hasPendingTeamApp = Boolean(!isTeamMember && myTeamApplication?.status === 'pending');

    // Worker mode: 'team' | 'pending_team' | 'independent'
    const workerMode = isTeamMember
      ? 'team'
      : hasPendingTeamApp && !isIndependentOptedIn
      ? 'pending_team'
      : 'independent';

    const myTeamRequests = userId
      ? store.teamRequests.filter((r) => String(r.clientId) === userId)
      : [];

    const myAssignments = myTeamMember
      ? store.teamRequests
          .filter(
            (r) =>
              String(r.primaryWorkerId) === myTeamMember.id ||
              String(r.backupWorkerId) === myTeamMember.id
          )
          .map((r) => ({
            ...r,
            assignmentRole: String(r.primaryWorkerId) === myTeamMember.id ? 'primary' : 'backup',
          }))
      : [];

    const myPenalties = myTeamMember
      ? store.penalties.filter((p) => String(p.workerId) === myTeamMember.id)
      : [];

    // Hide QuickHire Team members from public third-party worker browsing.
    const teamUserIdSet = new Set(store.teamMembers.map((m) => String(m.userId)).filter(Boolean));
    const teamUsernameSet = new Set(store.teamMembers.map((m) => String(m.username).toLowerCase()).filter(Boolean));
    const teamNameSet = new Set(store.teamMembers.map((m) => String(m.name).toLowerCase()).filter(Boolean));

    const isWorkerOnTeam = (worker) => {
      if (!worker) return false;
      if (worker.userId && teamUserIdSet.has(String(worker.userId))) return true;
      if (worker.username && teamUsernameSet.has(String(worker.username).toLowerCase())) return true;
      if (worker.name && teamNameSet.has(String(worker.name).toLowerCase())) return true;
      return false;
    };

    // Whether the signed-in client has unlocked outside third-party workers for a given category
    const hasOutsideFallbackForCategory = (cat) => {
      const label = categoryLabel(cat);
      return myTeamRequests.some(
        (r) => categoryLabel(r.category) === label && ['no_team_available', 'escalated'].includes(r.status)
      );
    };

    // Admin statistics
    const uniqueMarketplaceJobs = new Set([...myJobs, ...openJobs].map((j) => j.id)).size;
    const escalatedRequests = store.teamRequests.filter((r) => r.status === 'escalated');
    const teamFulfilledRequests = store.teamRequests.filter((r) =>
      ['assigned', 'in_progress', 'completed'].includes(r.status)
    );
    const activeRequestsCount = store.teamRequests.filter((r) =>
      ['pending_match', 'assigned', 'in_progress', 'no_team_available'].includes(r.status)
    ).length;
    const unfulfilledRequestsCount = store.teamRequests.filter(
      (r) => r.status === 'no_team_available'
    ).length;
    const teamRevenue = teamFulfilledRequests.reduce((sum, r) => sum + (Number(r.fixedPrice) || 0), 0);
    const completedRevenue = store.teamRequests
      .filter((r) => r.status === 'completed')
      .reduce((sum, r) => sum + (Number(r.fixedPrice) || 0), 0);
    const totalRequestsDecided = teamFulfilledRequests.length + escalatedRequests.length + unfulfilledRequestsCount;
    const fulfillmentRate =
      totalRequestsDecided > 0 ? Math.round((teamFulfilledRequests.length / totalRequestsDecided) * 100) : 100;
    const totalPenaltiesAmount = store.penalties.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const marketplaceTotalCount = Math.max(uniqueMarketplaceJobs, escalatedRequests.length);

    const adminStats = {
      teamMembersTotal: store.teamMembers.length,
      activeTeamMembers: store.teamMembers.filter((m) => m.status === 'active').length,
      salariedMembers: store.teamMembers.filter((m) => m.payModel === 'salary').length,
      taskBasedMembers: store.teamMembers.filter((m) => m.payModel === 'task').length,
      pendingApplicationsCount: store.teamApplications.filter((a) => a.status === 'pending').length,
      totalTeamRequests: store.teamRequests.length,
      teamFulfilledCount: teamFulfilledRequests.length,
      escalatedCount: escalatedRequests.length,
      unfulfilledCount: unfulfilledRequestsCount,
      openRequestsCount: activeRequestsCount,
      marketplaceJobsCount: marketplaceTotalCount,
      teamRevenue,
      completedRevenue,
      fulfillmentRate,
      noShowsCount: store.penalties.length,
      totalPenaltiesAmount,
    };

    return {
      myTeamMember,
      myTeamApplication,
      isTeamMember,
      workerMode,
      myTeamRequests,
      myAssignments,
      myPenalties,
      isWorkerOnTeam,
      hasOutsideFallbackForCategory,
      adminStats,
      getTeamRequest: (id) => store.teamRequests.find((r) => String(r.id) === String(id)) || null,
      getMemberPenalties: (workerId) => store.penalties.filter((p) => String(p.workerId) === String(workerId)),
    };
  }, [store, user, myJobs, openJobs]);

  const value = {
    teamMembers: store.teamMembers,
    teamApplications: store.teamApplications,
    pricingRules: store.pricingRules,
    teamRequests: store.teamRequests,
    penalties: store.penalties,
    ...derived,
    getPriceQuote,
    upsertPricingRule,
    deletePricingRule,
    submitTeamApplication,
    approveTeamApplication,
    rejectTeamApplication,
    switchToIndependentMode,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    updateMemberAvailability,
    createTeamRequest,
    escalateRequestToMarketplace,
    holdRequestInAdminQueue,
    cancelTeamRequest,
    reviewTeamRequest,
    updateAssignmentStatus,
    adminUpdateRequest,
    markWorkerNoShow,
    recordPenalty,
  };

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) {
    throw new Error('useTeam must be used within a TeamProvider');
  }
  return ctx;
}
