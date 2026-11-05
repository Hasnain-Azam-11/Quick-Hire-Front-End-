import client from './client';

// Client.ClientProfile (+ the User fields folded in): GET/PATCH /Client/me/
export const ME_ENDPOINT = '/Client/me/';

export async function fetchMe() {
  const { data } = await client.get(ME_ENDPOINT);
  return data;
}

function buildProfileBody(payload) {
  if (typeof FormData !== 'undefined' && payload instanceof FormData) {
    return { body: payload, config: { headers: { 'Content-Type': 'multipart/form-data' } } };
  }
  if (payload && typeof File !== 'undefined' && payload.profile_picture instanceof File) {
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, v);
    });
    return { body: fd, config: { headers: { 'Content-Type': 'multipart/form-data' } } };
  }
  return { body: payload, config: undefined };
}

// PATCH /Client/me/ (editable: email, first_name, last_name, phone_number, profile_picture).
export async function updateMe(payload) {
  const { body, config } = buildProfileBody(payload);
  const { data } = await client.patch(ME_ENDPOINT, body, config);
  return data;
}

// PUT /Client/me/
export async function replaceMe(payload) {
  const { body, config } = buildProfileBody(payload);
  const { data } = await client.put(ME_ENDPOINT, body, config);
  return data;
}

// Backend Me shape -> the fields the app's `user` object uses.
export function meFromApi(api) {
  const firstName = api.first_name || '';
  const lastName = api.last_name || '';
  return {
    clientProfileId: api.id,
    username: api.username,
    firstName,
    lastName,
    name: `${firstName} ${lastName}`.trim(),
    email: api.email || '',
    phone: api.phone_number || '',
    profilePicture: api.profile_picture || null,
    averageRating: Number(api.average_rating) || 0,
    joinedAt: api.created_at || null,
    // Present once the account has a worker bio (null otherwise) - confirms the worker role
    // independently of the local roles registry.
    workerBioId: api.worker_bio_id ?? null,
  };
}
