import client from './client';
import { fromBackendCategory, toBackendCategory } from './categories';
import { calcTotal, categoryLabel, isOneOff, toBackendPriceUnit } from '../constants/hiring';

export const TEAM_REQUEST_ENDPOINTS = {
  clientRequests: '/team-requests/',
  workerAssignments: '/team/assignments/',
  adminRequests: '/admin/team-requests/',
};

export const TEAM_REQUEST_STATUS_LABELS = {
  pending_match: 'Matching Team',
  assigned: 'Team Assigned',
  in_progress: 'In Progress',
  completed: 'Completed',
  no_team_available: 'No Team Available',
  escalated: 'Outside Marketplace',
  cancelled: 'Cancelled',
};

const unwrap = (data) => (Array.isArray(data) ? data : data?.results ?? []);

// ===== Mappers =====

export function teamRequestFromApi(api) {
  return {
    id: String(api.id),
    clientId: api.client_id != null ? String(api.client_id) : api.client != null ? String(api.client) : null,
    clientName: api.client_name || api.client_username || 'Client',
    title: api.title || `${fromBackendCategory(api.category)} Request`,
    category: fromBackendCategory(api.category),
    service: api.service || '',
    services: Array.isArray(api.services) ? api.services : api.service ? [api.service] : [],
    description: api.description || '',
    city: api.city || '',
    area: api.area || '',
    durationType: api.duration_type || 'day',
    durationCount: Number(api.duration_count) || 1,
    durationUnit: api.duration_unit || toBackendPriceUnit(api.duration_type || 'day'),
    startDate: api.start_date || '',
    unitPrice: Number(api.unit_price) || 0,
    fixedPrice: Number(api.fixed_price) || 0,
    status: api.status || 'pending_match',
    primaryWorkerId: api.primary_worker_id != null ? String(api.primary_worker_id) : null,
    primaryWorkerName: api.primary_worker_name || '',
    primaryWorkerAvatar: api.primary_worker_avatar || null,
    primaryWorkerPayModel: api.primary_worker_pay_model || null,
    backupWorkerId: api.backup_worker_id != null ? String(api.backup_worker_id) : null,
    backupWorkerName: api.backup_worker_name || '',
    backupSwapped: Boolean(api.backup_swapped),
    originalPrimaryWorkerId: api.original_primary_worker_id ? String(api.original_primary_worker_id) : null,
    originalPrimaryWorkerName: api.original_primary_worker_name || '',
    taskPay: api.task_pay != null ? Number(api.task_pay) : null,
    marketplaceJobId: api.marketplace_job_id ?? null,
    waitingInAdminQueue: Boolean(api.waiting_in_admin_queue),
    queueExpiresAt: api.queue_expires_at || null,
    review: api.review || null,
    createdAt: api.created_at || new Date().toISOString(),
    updatedAt: api.updated_at || api.created_at || new Date().toISOString(),
  };
}

export function teamRequestToApi(form) {
  const services = Array.isArray(form.services) ? form.services : form.service ? [form.service] : [];
  const primaryService = form.service || services[0] || '';
  const catLabel = categoryLabel(form.category);
  const title =
    String(form.title || '').trim() ||
    (primaryService ? `${primaryService} — QuickHire Team` : `${catLabel} help needed`);

  return {
    title,
    category: toBackendCategory(catLabel),
    service: primaryService,
    services,
    description: String(form.description || '').trim(),
    city: form.city,
    area: String(form.area || '').trim(),
    duration_type: form.durationType || 'day',
    duration_count: Number(form.durationCount) || 1,
    duration_unit: toBackendPriceUnit(form.durationType || 'day'),
    start_date: form.startDate,
  };
}

// ===== Client-side quote & auto-matching helpers (mirrored on backend) =====

// Fallback base rates (PKR) by category & duration unit when no explicit pricing rule matches.
const DEFAULT_UNIT_PRICES = {
  hour: 800,
  day: 2500,
  week: 14000,
  month: 35000,
  flat: 2500,
};

export function computePriceQuote(pricingRules, { category, service = '', durationType = 'day', durationCount = 1 }) {
  const cat = categoryLabel(category);
  const unit = toBackendPriceUnit(durationType);
  const normalizedService = String(service || '').trim().toLowerCase();

  // 1) Exact match: category + service + durationUnit
  let matched = pricingRules.find(
    (r) =>
      categoryLabel(r.category) === cat &&
      r.service &&
      r.service.toLowerCase() === normalizedService &&
      r.durationUnit === unit
  );

  // 2) Category default for durationUnit (service === '')
  if (!matched) {
    matched = pricingRules.find(
      (r) => categoryLabel(r.category) === cat && !r.service && r.durationUnit === unit
    );
  }

  // 3) Any rule in that category + service, scaled gracefully
  if (!matched && normalizedService) {
    const anyServiceRule = pricingRules.find(
      (r) => categoryLabel(r.category) === cat && r.service && r.service.toLowerCase() === normalizedService
    );
    if (anyServiceRule) {
      matched = scaleRuleToUnit(anyServiceRule, unit);
    }
  }

  // 4) Any category default rule, scaled gracefully
  if (!matched) {
    const anyCatRule = pricingRules.find((r) => categoryLabel(r.category) === cat && !r.service);
    if (anyCatRule) {
      matched = scaleRuleToUnit(anyCatRule, unit);
    }
  }

  const unitPrice = matched ? Number(matched.clientPrice) : DEFAULT_UNIT_PRICES[unit] || 2500;
  const total = calcTotal(unitPrice, durationType, durationCount);

  return {
    unitPrice,
    unit,
    total,
    isFlat: isOneOff(durationType) || durationType === 'permanent',
    matchedRuleId: matched?.id ?? null,
    matchedService: matched?.service || service || cat,
  };
}

function scaleRuleToUnit(rule, targetUnit) {
  const baseDay =
    rule.durationUnit === 'day'
      ? rule.clientPrice
      : rule.durationUnit === 'flat'
      ? rule.clientPrice
      : rule.durationUnit === 'hour'
      ? rule.clientPrice * 5
      : rule.durationUnit === 'week'
      ? Math.round(rule.clientPrice / 6)
      : Math.round(rule.clientPrice / 24);

  const multipliers = { hour: 0.25, day: 1, flat: 1, week: 5.5, month: 18 };
  const scaled = Math.max(500, Math.round((baseDay * (multipliers[targetUnit] || 1)) / 100) * 100);
  return { ...rule, clientPrice: scaled, durationUnit: targetUnit };
}

// Auto-matches a Primary + Backup team worker by category, city, and declared available date.
// Excludes workers already assigned as primary on the same date, and ranks by fewest penalties,
// highest rating, and lightest active workload.
export function autoMatchTeamWorkers({
  teamMembers,
  teamRequests,
  penalties,
  category,
  city,
  startDate,
  excludeWorkerIds = [],
}) {
  const cat = categoryLabel(category);
  const cityKey = String(city || '').trim().toLowerCase();
  const excluded = new Set(excludeWorkerIds.map(String));

  // Workers already booked as primary on `startDate` for an active request.
  const busyOnDate = new Set(
    teamRequests
      .filter(
        (r) =>
          r.startDate === startDate &&
          ['assigned', 'in_progress'].includes(r.status) &&
          r.primaryWorkerId
      )
      .map((r) => String(r.primaryWorkerId))
  );

  const penaltyCountByWorker = penalties.reduce((acc, p) => {
    acc[p.workerId] = (acc[p.workerId] || 0) + 1;
    return acc;
  }, {});

  const activeJobsByWorker = teamRequests.reduce((acc, r) => {
    if (['assigned', 'in_progress'].includes(r.status) && r.primaryWorkerId) {
      acc[r.primaryWorkerId] = (acc[r.primaryWorkerId] || 0) + 1;
    }
    return acc;
  }, {});

  const candidates = teamMembers
    .filter((m) => {
      if (m.status !== 'active') return false;
      if (excluded.has(String(m.id))) return false;
      if (busyOnDate.has(String(m.id))) return false;
      const matchesCat = (m.categories || []).some((c) => categoryLabel(c) === cat);
      const matchesCity = !cityKey || String(m.city || '').trim().toLowerCase() === cityKey;
      const matchesDate = !startDate || (m.availableDates || []).includes(startDate);
      return matchesCat && matchesCity && matchesDate;
    })
    .sort((a, b) => {
      const penDiff = (penaltyCountByWorker[a.id] || 0) - (penaltyCountByWorker[b.id] || 0);
      if (penDiff !== 0) return penDiff;
      const loadDiff = (activeJobsByWorker[a.id] || 0) - (activeJobsByWorker[b.id] || 0);
      if (loadDiff !== 0) return loadDiff;
      return (b.rating || 0) - (a.rating || 0);
    });

  return {
    primary: candidates[0] || null,
    backup: candidates[1] || null,
    candidates,
  };
}

// ===== Live API Calls =====

export async function createTeamRequestApi(form) {
  const { data } = await client.post(TEAM_REQUEST_ENDPOINTS.clientRequests, teamRequestToApi(form));
  return teamRequestFromApi(data);
}

export async function fetchTeamRequestsApi(params = {}) {
  const { data } = await client.get(TEAM_REQUEST_ENDPOINTS.clientRequests, { params });
  return unwrap(data).map(teamRequestFromApi);
}

export async function fetchTeamRequestApi(id) {
  const { data } = await client.get(`${TEAM_REQUEST_ENDPOINTS.clientRequests}${id}/`);
  return teamRequestFromApi(data);
}

export async function escalateTeamRequestApi(id) {
  const { data } = await client.post(`${TEAM_REQUEST_ENDPOINTS.clientRequests}${id}/escalate/`);
  return teamRequestFromApi(data);
}

export async function cancelTeamRequestApi(id) {
  const { data } = await client.post(`${TEAM_REQUEST_ENDPOINTS.clientRequests}${id}/cancel/`);
  return teamRequestFromApi(data);
}

export async function fetchWorkerAssignmentsApi() {
  const { data } = await client.get(TEAM_REQUEST_ENDPOINTS.workerAssignments);
  return unwrap(data).map(teamRequestFromApi);
}

export async function startWorkerAssignmentApi(id) {
  const { data } = await client.post(`${TEAM_REQUEST_ENDPOINTS.workerAssignments}${id}/start/`);
  return teamRequestFromApi(data);
}

export async function completeWorkerAssignmentApi(id) {
  const { data } = await client.post(`${TEAM_REQUEST_ENDPOINTS.workerAssignments}${id}/complete/`);
  return teamRequestFromApi(data);
}

export async function fetchAdminTeamRequestsApi(params = {}) {
  const { data } = await client.get(TEAM_REQUEST_ENDPOINTS.adminRequests, { params });
  return unwrap(data).map(teamRequestFromApi);
}

export async function patchAdminTeamRequestApi(id, fields) {
  const { data } = await client.patch(`${TEAM_REQUEST_ENDPOINTS.adminRequests}${id}/`, fields);
  return teamRequestFromApi(data);
}

export async function markRequestNoShowApi(id, { reason, penaltyAmount, replacementWorkerId }) {
  const { data } = await client.post(`${TEAM_REQUEST_ENDPOINTS.adminRequests}${id}/no-show/`, {
    reason,
    penalty_amount: Number(penaltyAmount) || 0,
    replacement_worker_id: replacementWorkerId || null,
  });
  return teamRequestFromApi(data);
}
