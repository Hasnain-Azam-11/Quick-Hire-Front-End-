import client from './client';

export const ENDPOINTS = {
  register: '/Client/registration/',
  login: '/Client/login/',
  refresh: '/Client/token/refresh/',
  logout: '/Client/logout/',
};

function toMultipartIfNeeded(payload) {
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

// POST { username, email, password, first_name, last_name, phone_number, profile_picture? } -> created client profile.
export async function registerClient(payload) {
  const { body, config } = toMultipartIfNeeded(payload);
  const { data } = await client.post(ENDPOINTS.register, body, config);
  return data;
}

// POST /Client/login/ { username, password } -> { access, refresh, token, client_profile_id, worker_bio_id, is_worker }.
export async function requestToken(credentials) {
  const { data } = await client.post(ENDPOINTS.login, credentials);
  return data;
}

// POST /Client/logout/ { refresh } with Bearer header -> 205 Reset Content.
export async function logoutClient(refresh) {
  if (!refresh) return;
  await client.post(ENDPOINTS.logout, { refresh }, { _skipAuthRefresh: true });
}

// Backend login response -> the fields AuthContext and sessionStorage need.
export function loginFromApi(data) {
  const workerBioId = data.worker_bio_id ?? data.worker_Bio_id ?? null;
  return {
    access: data.access ?? data.token ?? null,
    refresh: data.refresh ?? null,
    token: data.token ?? data.access ?? null,
    clientProfileId: data.client_profile_id ?? null,
    workerBioId,
    isWorker: Boolean(data.is_worker || workerBioId != null),
  };
}

// Turns an axios error into `{ form, fields }`: `form` is a message for the whole form,
// `fields` maps API field names (username, email, password, phone_number) to their first error.
export function describeApiError(error) {
  const result = { form: '', fields: {} };

  if (!error.response) {
    result.form =
      error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : "Can't reach the server. Please check your connection and that the backend is running.";
    return result;
  }

  const { status, data } = error.response;

  if (status === 400 && data && typeof data === 'object') {
    Object.entries(data).forEach(([key, value]) => {
      const message = Array.isArray(value) ? value[0] : typeof value === 'string' ? value : null;
      if (!message) return;
      if (key === 'non_field_errors' || key === 'detail') result.form = message;
      else result.fields[key] = message;
    });
    if (!result.form && Object.keys(result.fields).length === 0) {
      result.form = 'Please check your details and try again.';
    }
    return result;
  }

  if (status === 404) result.form = 'The server endpoint was not found (404). Please contact support.';
  else if (status >= 500) {
    // The dev proxy answers with an empty 500 when Django is not running; a real Django error has a body.
    const hasBody = data !== '' && data != null;
    result.form = hasBody
      ? `Something went wrong on the server (HTTP ${status}). Check the backend's console for the error.`
      : "The server isn't responding right now. Please make sure the backend is running and try again.";
  } else {
    result.form = data?.detail || 'Something went wrong. Please try again.';
  }

  return result;
}
