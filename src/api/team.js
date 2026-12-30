import client from './client';
import { USE_MOCK_API } from './config';
import { fromBackendCategory, toBackendCategory } from './categories';
import { toBackendPriceUnit } from '../constants/hiring';

// Automatically flips to live mode when USE_MOCK_API is false in src/api/config.js.
export const USE_LIVE_TEAM_API = !USE_MOCK_API;

export const TEAM_ENDPOINTS = {
  applications: '/team/applications/',
  myApplication: '/team/applications/me/',
  availability: '/team/availability/',
  assignments: '/team/assignments/',
  pricingQuote: '/pricing/quote/',
  adminApplications: '/admin/team/applications/',
  adminMembers: '/admin/team/members/',
  adminPricing: '/admin/pricing/',
  adminPenalties: '/admin/team/penalties/',
  adminStats: '/admin/stats/',
};

const unwrap = (data) => (Array.isArray(data) ? data : data?.results ?? []);

// ===== Mappers =====

export function teamMemberFromApi(api) {
  const categories = Array.isArray(api.categories)
    ? api.categories.map(fromBackendCategory)
    : api.category
    ? [fromBackendCategory(api.category)]
    : [];

  return {
    id: String(api.id),
    userId: api.user_id != null ? String(api.user_id) : api.user != null ? String(api.user) : null,
    username: api.username || '',
    name: api.name || api.full_name || 'Team Worker',
    phone: api.phone || api.phone_number || '',
    email: api.email || '',
    picture: api.picture || api.profile_picture || null,
    city: api.city || '',
    categories,
    subcategories: Array.isArray(api.subcategories) ? api.subcategories : [],
    payModel: api.pay_model === 'task' ? 'task' : 'salary', // 'salary' | 'task'
    monthlySalary: api.monthly_salary != null ? Number(api.monthly_salary) : null,
    availableDates: Array.isArray(api.available_dates) ? [...api.available_dates].sort() : [],
    status: api.status || (api.is_active === false ? 'inactive' : 'active'), // 'active' | 'inactive' | 'suspended'
    experience: Number(api.years_of_experience ?? api.experience) || 0,
    rating: Number(api.rating) || 4.9,
    completedJobs: Number(api.completed_jobs) || 0,
    verified: true,
    cnicMasked: api.cnic_masked || '',
    joinedAt: api.joined_at || api.created_at || new Date().toISOString(),
  };
}

export function teamMemberToApi(member) {
  return {
    name: String(member.name || '').trim(),
    phone_number: String(member.phone || '').trim(),
    email: String(member.email || '').trim(),
    city: member.city,
    categories: (member.categories || []).map(toBackendCategory),
    subcategories: member.subcategories || [],
    pay_model: member.payModel || 'salary',
    monthly_salary: member.payModel === 'salary' ? Number(member.monthlySalary) || 0 : null,
    available_dates: member.availableDates || [],
    status: member.status || 'active',
    years_of_experience: Number(member.experience) || 0,
  };
}

export function teamApplicationFromApi(api) {
  const categories = Array.isArray(api.categories)
    ? api.categories.map(fromBackendCategory)
    : api.category
    ? [fromBackendCategory(api.category)]
    : [];

  return {
    id: String(api.id),
    userId: api.user_id != null ? String(api.user_id) : api.user != null ? String(api.user) : null,
    username: api.username || '',
    name: api.name || api.full_name || 'Applicant',
    phone: api.phone || api.phone_number || '',
    email: api.email || '',
    city: api.city || '',
    cnic: api.cnic || '',
    age: Number(api.age) || null,
    experience: Number(api.years_of_experience ?? api.experience) || 0,
    categories,
    subcategories: Array.isArray(api.subcategories) ? api.subcategories : [],
    payModel: api.pay_model === 'task' ? 'task' : 'salary',
    expectedSalary: api.expected_salary != null ? Number(api.expected_salary) : null,
    availableDates: Array.isArray(api.available_dates) ? [...api.available_dates].sort() : [],
    bio: api.bio || '',
    status: api.status || 'pending', // 'pending' | 'approved' | 'rejected'
    adminNote: api.admin_note || '',
    createdAt: api.created_at || new Date().toISOString(),
    reviewedAt: api.reviewed_at || null,
  };
}

export function teamApplicationToApi(form) {
  return {
    name: String(form.name || '').trim(),
    phone_number: String(form.phone || '').trim(),
    email: String(form.email || '').trim(),
    city: form.city,
    cnic: form.cnic,
    age: form.age ? Number(form.age) : null,
    years_of_experience: Number(form.experience) || 0,
    categories: (form.categories || []).map(toBackendCategory),
    subcategories: form.subcategories || [],
    pay_model: form.payModel || 'salary',
    expected_salary: form.payModel === 'salary' && form.expectedSalary ? Number(form.expectedSalary) : null,
    available_dates: form.availableDates || [],
    bio: String(form.bio || '').trim(),
  };
}

export function pricingRuleFromApi(api) {
  return {
    id: String(api.id),
    category: fromBackendCategory(api.category),
    service: api.service || '', // empty string = category default
    durationUnit: api.duration_unit || 'day',
    clientPrice: Number(api.client_price ?? api.price) || 0,
    notes: api.notes || '',
    updatedAt: api.updated_at || new Date().toISOString(),
  };
}

export function pricingRuleToApi(rule) {
  return {
    category: toBackendCategory(rule.category),
    service: String(rule.service || '').trim(),
    duration_unit: toBackendPriceUnit(rule.durationUnit || 'day'),
    client_price: Number(rule.clientPrice) || 0,
    notes: String(rule.notes || '').trim(),
  };
}

export function penaltyFromApi(api) {
  return {
    id: String(api.id),
    workerId: String(api.worker_id ?? api.worker),
    workerName: api.worker_name || 'Team Worker',
    requestId: api.request_id != null ? String(api.request_id) : null,
    requestTitle: api.request_title || '',
    reason: api.reason || 'No-show',
    amount: Number(api.amount) || 0,
    createdAt: api.created_at || new Date().toISOString(),
    createdBy: api.created_by || 'Admin',
  };
}

export function penaltyToApi(p) {
  return {
    worker: p.workerId,
    team_request: p.requestId || null,
    reason: String(p.reason || '').trim(),
    amount: Number(p.amount) || 0,
  };
}

// ===== Live API Calls (ready when backend is deployed) =====

export async function submitTeamApplicationApi(form) {
  const { data } = await client.post(TEAM_ENDPOINTS.applications, teamApplicationToApi(form));
  return teamApplicationFromApi(data);
}

export async function fetchMyTeamApplicationApi() {
  const { data } = await client.get(TEAM_ENDPOINTS.myApplication);
  return teamApplicationFromApi(data);
}

export async function fetchAdminTeamApplicationsApi(params = {}) {
  const { data } = await client.get(TEAM_ENDPOINTS.adminApplications, { params });
  return unwrap(data).map(teamApplicationFromApi);
}

export async function reviewTeamApplicationApi(id, { status, payModel, monthlySalary, adminNote }) {
  const { data } = await client.patch(`${TEAM_ENDPOINTS.adminApplications}${id}/`, {
    status,
    pay_model: payModel,
    monthly_salary: payModel === 'salary' ? Number(monthlySalary) || 0 : null,
    admin_note: adminNote || '',
  });
  return teamApplicationFromApi(data);
}

export async function fetchTeamMembersApi(params = {}) {
  const { data } = await client.get(TEAM_ENDPOINTS.adminMembers, { params });
  return unwrap(data).map(teamMemberFromApi);
}

export async function createTeamMemberApi(member) {
  const { data } = await client.post(TEAM_ENDPOINTS.adminMembers, teamMemberToApi(member));
  return teamMemberFromApi(data);
}

export async function patchTeamMemberApi(id, fields) {
  const { data } = await client.patch(`${TEAM_ENDPOINTS.adminMembers}${id}/`, fields);
  return teamMemberFromApi(data);
}

export async function deleteTeamMemberApi(id) {
  await client.delete(`${TEAM_ENDPOINTS.adminMembers}${id}/`);
}

export async function fetchWorkerAvailabilityApi() {
  const { data } = await client.get(TEAM_ENDPOINTS.availability);
  return Array.isArray(data?.available_dates) ? data.available_dates : [];
}

export async function updateWorkerAvailabilityApi(availableDates) {
  const { data } = await client.put(TEAM_ENDPOINTS.availability, { available_dates: availableDates });
  return Array.isArray(data?.available_dates) ? data.available_dates : availableDates;
}

export async function fetchPricingRulesApi() {
  const { data } = await client.get(TEAM_ENDPOINTS.adminPricing);
  return unwrap(data).map(pricingRuleFromApi);
}

export async function createPricingRuleApi(rule) {
  const { data } = await client.post(TEAM_ENDPOINTS.adminPricing, pricingRuleToApi(rule));
  return pricingRuleFromApi(data);
}

export async function patchPricingRuleApi(id, rule) {
  const { data } = await client.patch(`${TEAM_ENDPOINTS.adminPricing}${id}/`, pricingRuleToApi(rule));
  return pricingRuleFromApi(data);
}

export async function deletePricingRuleApi(id) {
  await client.delete(`${TEAM_ENDPOINTS.adminPricing}${id}/`);
}

export async function fetchPriceQuoteApi({ category, service, durationUnit }) {
  const { data } = await client.get(TEAM_ENDPOINTS.pricingQuote, {
    params: {
      category: toBackendCategory(category),
      service: service || '',
      duration: toBackendPriceUnit(durationUnit),
    },
  });
  return data;
}

export async function fetchPenaltiesApi(params = {}) {
  const { data } = await client.get(TEAM_ENDPOINTS.adminPenalties, { params });
  return unwrap(data).map(penaltyFromApi);
}

export async function createPenaltyApi(payload) {
  const { data } = await client.post(TEAM_ENDPOINTS.adminPenalties, penaltyToApi(payload));
  return penaltyFromApi(data);
}

export async function fetchAdminStatsApi() {
  const { data } = await client.get(TEAM_ENDPOINTS.adminStats);
  return data;
}
