import client from './client';
import { fromBackendCategory } from './categories';
import { toBackendPriceUnit } from '../constants/hiring';

// hiring.Deal & hiring.Offer: all job applications, direct hire requests, price negotiations,
// and state transitions (accept, decline, cancel, complete) go through /hiring/deals/.
export const DEALS_ENDPOINT = '/hiring/deals/';

export const DEAL_STATUS_CHOICES = [
  'negotiating',
  'agreed',
  'in_progress',
  'completed',
  'declined',
  'cancelled',
  'expired',
];

export const OFFER_STATUS_CHOICES = ['pending', 'accepted', 'superseded', 'declined'];

const unwrapList = (data) => (Array.isArray(data) ? data : data?.results ?? []);

export function offerFromApi(api) {
  return {
    id: api.id,
    deal: api.deal,
    sender: api.sender, // 'client' | 'worker'
    price: Number(api.price) || 0,
    rawPrice: api.price,
    priceUnit: api.price_unit || 'day',
    message: api.message || '',
    status: api.status, // 'pending' | 'accepted' | 'superseded' | 'declined'
    createdAt: api.created_at,
  };
}

export function dealFromApi(api, viewer = {}) {
  const offers = Array.isArray(api.offers) ? api.offers.map(offerFromApi) : [];
  const pendingOffer = [...offers].reverse().find((o) => o.status === 'pending') || null;
  const latestOffer = offers[offers.length - 1] || null;
  const openingOffer = offers[0] || null;
  const agreedPrice = api.agreed_price != null ? Number(api.agreed_price) : null;

  const myRole =
    viewer.clientProfileId != null && api.client === viewer.clientProfileId
      ? 'client'
      : viewer.workerBioId != null && api.worker === viewer.workerBioId
      ? 'worker'
      : viewer.username && api.client_username === viewer.username
      ? 'client'
      : viewer.username && api.worker_username === viewer.username
      ? 'worker'
      : null;

  const effectivePrice = agreedPrice ?? pendingOffer?.price ?? latestOffer?.price ?? 0;
  const effectivePriceUnit = api.price_unit || pendingOffer?.priceUnit || latestOffer?.priceUnit || 'day';

  const isNegotiating = api.status === 'negotiating';
  const isBooked = api.status === 'agreed' || api.status === 'in_progress';
  const isTerminal = ['completed', 'declined', 'cancelled', 'expired'].includes(api.status);

  return {
    id: api.id,
    client: api.client,
    clientUsername: api.client_username || `Client #${api.client}`,
    worker: api.worker,
    workerUsername: api.worker_username || `Worker #${api.worker}`,
    jobPost: api.job_post ?? null,
    jobTitle: api.job_title || null,
    workerService: api.worker_service ?? null,
    serviceCategory: api.service_category ? fromBackendCategory(api.service_category) : null,
    initiatedBy: api.initiated_by, // 'client' | 'worker'
    status: api.status,
    agreedPrice,
    priceUnit: api.price_unit || null,
    agreedAt: api.agreed_at || null,
    completedAt: api.completed_at || null,
    offers,
    pendingOffer,
    latestOffer,
    openingOffer,
    effectivePrice,
    effectivePriceUnit,
    myRole,
    canAccept: isNegotiating && Boolean(pendingOffer) && Boolean(myRole) && pendingOffer.sender !== myRole,
    canCounter: isNegotiating && Boolean(myRole),
    canDecline: isNegotiating && Boolean(myRole),
    canCancel: (isNegotiating || isBooked) && Boolean(myRole),
    canComplete: isBooked && myRole === 'client',
    isTerminal,
    createdAt: api.created_at,
    updatedAt: api.updated_at,
  };
}

// GET /hiring/deals/ — Optional params: role, status, job_post, worker_service, initiated_by
export async function fetchDeals(params = {}) {
  const { data } = await client.get(DEALS_ENDPOINT, { params });
  return unwrapList(data);
}

// GET /hiring/deals/<id>/
export async function fetchDeal(id) {
  const { data } = await client.get(`${DEALS_ENDPOINT}${id}/`);
  return data;
}

// POST /hiring/deals/ — Provide EITHER jobPost OR workerService, never both.
export async function createDeal({ jobPost, workerService, price, priceUnit, message = '' }) {
  const payload = {
    price: String(price),
    price_unit: toBackendPriceUnit(priceUnit),
    message: String(message || '').trim(),
  };
  if (jobPost != null) {
    payload.job_post = Number(jobPost);
  } else if (workerService != null) {
    payload.worker_service = Number(workerService);
  }
  const { data } = await client.post(DEALS_ENDPOINT, payload);
  return data;
}

// POST /hiring/deals/<id>/offers/ — Send a counter-offer while deal.status === 'negotiating'
export async function sendCounterOffer(dealId, { price, priceUnit, message = '' }) {
  const { data } = await client.post(`${DEALS_ENDPOINT}${dealId}/offers/`, {
    price: String(price),
    price_unit: toBackendPriceUnit(priceUnit),
    message: String(message || '').trim(),
  });
  return data;
}

// POST /hiring/deals/<id>/accept/ — Accept pending offer (when pendingOffer.sender !== myRole)
export async function acceptDeal(dealId) {
  const { data } = await client.post(`${DEALS_ENDPOINT}${dealId}/accept/`, {});
  return data;
}

// POST /hiring/deals/<id>/decline/ — Decline deal (while deal.status === 'negotiating')
export async function declineDeal(dealId) {
  const { data } = await client.post(`${DEALS_ENDPOINT}${dealId}/decline/`, {});
  return data;
}

// POST /hiring/deals/<id>/cancel/ — Cancel deal (negotiating, agreed, or in_progress)
export async function cancelDeal(dealId) {
  const { data } = await client.post(`${DEALS_ENDPOINT}${dealId}/cancel/`, {});
  return data;
}

// POST /hiring/deals/<id>/complete/ — Complete deal (client only, when agreed or in_progress)
export async function completeDeal(dealId) {
  const { data } = await client.post(`${DEALS_ENDPOINT}${dealId}/complete/`, {});
  return data;
}
