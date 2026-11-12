const ACCESS_KEY = 'access';
const REFRESH_KEY = 'refresh';
const CLIENT_PROFILE_ID_KEY = 'client_profile_id';
const WORKER_BIO_ID_KEY = 'worker_bio_id';
const IS_WORKER_KEY = 'is_worker';
const USER_SESSION_KEY = 'quickhire_user';

const LEGACY_LOCAL_KEYS = ['quickhire_token', 'quickhire_user', 'quickhire_role'];

const authFailureListeners = new Set();

export function onAuthFailure(listener) {
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
}

export function notifyAuthFailure() {
  authFailureListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // ignore listener errors
    }
  });
}

function parseNullableId(raw) {
  if (raw == null || raw === '' || raw === 'null' || raw === 'undefined') return null;
  const num = Number(raw);
  return Number.isNaN(num) ? raw : num;
}

export function getAccessToken() {
  try {
    return sessionStorage.getItem(ACCESS_KEY) || null;
  } catch {
    return null;
  }
}

// Backwards-compatible alias
export const getToken = getAccessToken;

export function getRefreshToken() {
  try {
    return sessionStorage.getItem(REFRESH_KEY) || null;
  } catch {
    return null;
  }
}

export function setTokens({ access, refresh }) {
  try {
    if (access !== undefined) {
      if (access) sessionStorage.setItem(ACCESS_KEY, access);
      else sessionStorage.removeItem(ACCESS_KEY);
    }
    if (refresh !== undefined) {
      if (refresh) sessionStorage.setItem(REFRESH_KEY, refresh);
      else sessionStorage.removeItem(REFRESH_KEY);
    }
  } catch (e) {
    console.error('Error saving JWT tokens to sessionStorage:', e);
  }
}

export function setToken(access) {
  setTokens({ access });
}

export function setAuthSession({ access, refresh, clientProfileId, workerBioId, isWorker }) {
  try {
    if (access !== undefined) {
      if (access) sessionStorage.setItem(ACCESS_KEY, access);
      else sessionStorage.removeItem(ACCESS_KEY);
    }
    if (refresh !== undefined) {
      if (refresh) sessionStorage.setItem(REFRESH_KEY, refresh);
      else sessionStorage.removeItem(REFRESH_KEY);
    }
    if (clientProfileId !== undefined) {
      sessionStorage.setItem(
        CLIENT_PROFILE_ID_KEY,
        clientProfileId != null ? String(clientProfileId) : 'null'
      );
    }
    if (workerBioId !== undefined) {
      sessionStorage.setItem(
        WORKER_BIO_ID_KEY,
        workerBioId != null ? String(workerBioId) : 'null'
      );
    }
    if (isWorker !== undefined) {
      sessionStorage.setItem(IS_WORKER_KEY, String(Boolean(isWorker)));
    }
  } catch (e) {
    console.error('Error saving auth session to sessionStorage:', e);
  }
}

export function getAuthSession() {
  try {
    const access = sessionStorage.getItem(ACCESS_KEY) || null;
    const refresh = sessionStorage.getItem(REFRESH_KEY) || null;
    const clientProfileId = parseNullableId(sessionStorage.getItem(CLIENT_PROFILE_ID_KEY));
    const workerBioId = parseNullableId(sessionStorage.getItem(WORKER_BIO_ID_KEY));
    const isWorkerRaw = sessionStorage.getItem(IS_WORKER_KEY);
    const isWorker = isWorkerRaw === 'true' || workerBioId != null;
    return { access, refresh, clientProfileId, workerBioId, isWorker };
  } catch {
    return { access: null, refresh: null, clientProfileId: null, workerBioId: null, isWorker: false };
  }
}

export function clearAuthSession() {
  try {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(CLIENT_PROFILE_ID_KEY);
    sessionStorage.removeItem(WORKER_BIO_ID_KEY);
    sessionStorage.removeItem(IS_WORKER_KEY);
    sessionStorage.removeItem(USER_SESSION_KEY);
    LEGACY_LOCAL_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    // nothing to clear
  }
}

export const clearToken = clearAuthSession;
