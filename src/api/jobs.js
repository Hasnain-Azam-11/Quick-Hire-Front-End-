import client from './client';
import { fromBackendCategory, toBackendCategory } from './categories';
import { isOneOff, toBackendPriceUnit } from '../constants/hiring';
import { mediaUrl } from '../utils/media';

// Client.JobPost: title, job_description, city, area, category, duration_unit, duration, start_date, status.
// Subcategory tags ("services" selected in CategoryRequestForm) are folded into job_description:
//   job_description = "Services: A, B\n\n<description>"
//   duration        = "3 months" | "1 day" | "2 years" | "Event" | "Task" | "Session" | "Permanent"
export const JOB_ENDPOINT = '/Client/jobs/';

const STATUS_LABELS = { open: 'Open', assigned: 'Assigned', completed: 'Completed', cancelled: 'Cancelled' };

export function encodeDuration(type, count) {
  if (type === 'permanent') return 'Permanent';
  if (isOneOff(type)) return `${type[0].toUpperCase()}${type.slice(1)}`;
  const n = Number(count) || 1;
  return `${n} ${type}${n === 1 ? '' : 's'}`;
}

export function decodeDuration(text) {
  const raw = String(text || '').trim();
  if (/^permanent$/i.test(raw)) return { durationType: 'permanent', durationCount: 1 };
  const oneOff = /^(event|task|session)$/i.exec(raw);
  if (oneOff) return { durationType: oneOff[1].toLowerCase(), durationCount: 1 };
  const match = /^(\d+)\s*(hour|day|week|month|year)s?$/i.exec(raw);
  if (match) return { durationType: match[2].toLowerCase(), durationCount: Number(match[1]) };
  return { durationType: null, durationCount: 1 };
}

export function encodeDescription({ services = [], description = '' }) {
  const lines = [];
  if (services.length) lines.push(`Services: ${services.join(', ')}`);
  return lines.length ? `${lines.join('\n')}\n\n${description.trim()}` : description.trim();
}

export function decodeDescription(text) {
  let rest = String(text || '');
  let title = '';
  let services = [];

  const titleMatch = /^Title: (.*)\n/.exec(rest);
  if (titleMatch) {
    title = titleMatch[1];
    rest = rest.slice(titleMatch[0].length);
  }
  const servicesMatch = /^Services: (.*)\n/.exec(rest);
  if (servicesMatch) {
    services = servicesMatch[1].split(', ').filter(Boolean);
    rest = rest.slice(servicesMatch[0].length);
  }
  if ((titleMatch || servicesMatch) && rest.startsWith('\n')) rest = rest.slice(1);

  return { title, services, description: rest };
}

// Website form -> request body for POST /Client/jobs/
export function jobToApi(form) {
  const categoryLabel = form.category || 'Service';
  const services = Array.isArray(form.services) ? form.services : [];
  const title =
    (form.title || '').trim() ||
    (services.length ? `${services.join(' / ')} needed` : `${categoryLabel} help needed`);

  return {
    title,
    job_description: encodeDescription({ services, description: form.description || '' }),
    city: form.city,
    area: (form.area || '').trim(),
    category: toBackendCategory(form.category),
    duration_unit: form.durationUnit || toBackendPriceUnit(form.durationType),
    duration: encodeDuration(form.durationType, form.durationCount),
    start_date: form.startDate,
    status: 'open',
  };
}

// Backend job -> the shape the pages use. `viewer` says which jobs belong to the signed-in user.
export function jobFromApi(api, viewer = {}) {
  const { title: legacyTitle, services, description } = decodeDescription(api.job_description);
  const { durationType, durationCount } = decodeDuration(api.duration);
  const isMine = viewer.clientProfileId != null && api.client === viewer.clientProfileId;
  const resolvedTitle =
    (api.title || '').trim() ||
    legacyTitle ||
    (services.length ? `${services.join(' / ')} needed` : `${fromBackendCategory(api.category)} help needed`);

  return {
    id: api.id,
    isMine,
    clientProfileId: api.client,
    clientId: isMine ? viewer.id : `client-${api.client}`,
    clientName: isMine ? viewer.name : api.client_username || `Client #${api.client}`,
    clientPicture: mediaUrl(api.client_picture),
    clientRating: Number(api.client_rating) || 0,
    clientType: 'Client',
    title: resolvedTitle,
    services,
    category: fromBackendCategory(api.category),
    city: api.city,
    area: api.area,
    durationUnit: api.duration_unit || toBackendPriceUnit(durationType),
    durationType,
    durationCount,
    durationText: api.duration,
    startDate: api.start_date,
    description,
    rawStatus: api.status || 'open',
    status: STATUS_LABELS[api.status] || 'Open',
    createdAt: api.created_at,
    updatedAt: api.updated_at,
    assignedWorkerId: null,
    assignedWorker: '',
    hasReview: false,
  };
}

const unwrap = (data) => (Array.isArray(data) ? data : data?.results ?? []);

function nextPath(nextUrl) {
  if (!nextUrl) return null;
  try {
    const parsed = new URL(nextUrl);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return nextUrl;
  }
}

export async function fetchJobs(params = {}) {
  const { data } = await client.get(JOB_ENDPOINT, { params });
  if (Array.isArray(data) || params.page != null) {
    return unwrap(data);
  }
  const all = [...unwrap(data)];
  let cursor = nextPath(data?.next);
  let pages = 1;
  while (cursor && pages < 10) {
    const res = await client.get(cursor);
    all.push(...unwrap(res.data));
    cursor = nextPath(res.data?.next);
    pages += 1;
  }
  return all;
}

export async function fetchJob(id) {
  const { data } = await client.get(`${JOB_ENDPOINT}${id}/`);
  return data;
}

export async function postJob(form) {
  const { data } = await client.post(JOB_ENDPOINT, jobToApi(form));
  return data;
}

export async function updateJob(id, fields) {
  const { data } = await client.patch(`${JOB_ENDPOINT}${id}/`, fields);
  return data;
}

export async function replaceJob(id, payload) {
  const { data } = await client.put(`${JOB_ENDPOINT}${id}/`, payload);
  return data;
}

export async function deleteJob(id) {
  await client.delete(`${JOB_ENDPOINT}${id}/`);
}
