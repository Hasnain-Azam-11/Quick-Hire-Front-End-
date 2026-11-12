import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAuthSession,
  getAccessToken,
  getAuthSession,
  getRefreshToken,
  onAuthFailure,
  setAuthSession,
} from '../api/token';
import { loginFromApi, logoutClient, registerClient, requestToken } from '../api/auth';
import { fetchMe, meFromApi } from '../api/profile';

const AuthContext = createContext(null);

const USER_KEY = 'quickhire_user';
const USERS_KEY = 'quickhire_users';

const newId = () => `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Accepts the old single-`role` shape and returns `{ roles, activeRole, isWorker }`.
function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const legacyRole = raw.role;
  const workerFlag = Boolean(raw.isWorker || raw.workerBioId != null || legacyRole === 'worker');
  let roles = Array.isArray(raw.roles)
    ? [...raw.roles]
    : workerFlag
    ? ['client', 'worker']
    : ['client'];
  if (!roles.includes('client')) roles = ['client', ...roles];
  if (workerFlag && !roles.includes('worker')) roles = [...roles, 'worker'];

  const isWorker = roles.includes('worker');
  const activeRole = roles.includes(raw.activeRole)
    ? raw.activeRole
    : roles.includes(legacyRole)
    ? legacyRole
    : isWorker
    ? 'worker'
    : 'client';

  const next = { ...raw, roles, activeRole, isWorker };
  delete next.role;
  if (!next.id) next.id = raw.username || newId();
  return next;
}

function readUsers() {
  try {
    const list = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeUsers(list) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Error saving users to localStorage:', e);
  }
}

const findProfile = (username) => readUsers().find((u) => u.username === username) || null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const session = getAuthSession();
      if (!session.access) return null;

      const cached = JSON.parse(sessionStorage.getItem(USER_KEY));
      const base =
        cached && typeof cached === 'object'
          ? cached
          : {
              id: session.clientProfileId ? `client-${session.clientProfileId}` : 'me',
              username: '',
              name: '',
              email: '',
              phone: '',
              city: '',
              accountType: 'individual',
              roles: session.isWorker ? ['client', 'worker'] : ['client'],
              activeRole: session.isWorker ? 'worker' : 'client',
            };

      const roles = session.isWorker
        ? Array.from(new Set([...(base.roles || ['client']), 'worker']))
        : base.roles || ['client'];

      return normalizeUser({
        ...base,
        roles,
        isWorker: session.isWorker,
        clientProfileId: session.clientProfileId ?? base.clientProfileId ?? null,
        workerBioId: session.workerBioId ?? base.workerBioId ?? null,
      });
    } catch (e) {
      console.error('Error loading user from sessionStorage:', e);
      return null;
    }
  });

  // Listen for token refresh failures from the Axios interceptor.
  useEffect(() => {
    return onAuthFailure(() => {
      setUser(null);
    });
  }, []);

  // Keep sessionStorage and the local account registry in sync with `user`.
  useEffect(() => {
    try {
      if (!user) {
        sessionStorage.removeItem(USER_KEY);
        return;
      }
      sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      setAuthSession({
        clientProfileId: user.clientProfileId ?? null,
        workerBioId: user.workerBioId ?? null,
        isWorker: Boolean(user.isWorker || user.roles?.includes('worker') || user.workerBioId != null),
      });
      if (user.username) {
        const others = readUsers().filter((u) => u.id !== user.id && u.username !== user.username);
        writeUsers([...others, user]);
      }
    } catch (e) {
      console.error('Error saving user to sessionStorage:', e);
    }
  }, [user]);

  // On a page refresh (an access token in sessionStorage), quietly refresh from GET /Client/me/.
  useEffect(() => {
    if (!user || !getAccessToken()) return;
    let cancelled = false;
    fetchMe()
      .then((api) => {
        if (cancelled) return;
        const me = meFromApi(api);
        setUser((prev) =>
          prev
            ? normalizeUser({
                ...prev,
                ...me,
                id: me.username || prev.id,
                isWorker: Boolean(prev.isWorker || me.workerBioId != null),
              })
            : prev
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const withBackendProfile = async (localFallback, session) => {
    const isWorker = Boolean(session?.isWorker || session?.workerBioId != null || localFallback.roles?.includes('worker'));
    const roles =
      isWorker && !localFallback.roles.includes('worker')
        ? [...localFallback.roles, 'worker']
        : localFallback.roles;
    const base = {
      ...localFallback,
      roles,
      isWorker,
      clientProfileId: session?.clientProfileId ?? localFallback.clientProfileId ?? null,
      workerBioId: session?.workerBioId ?? localFallback.workerBioId ?? null,
    };
    try {
      const me = meFromApi(await fetchMe());
      return normalizeUser({
        ...base,
        ...me,
        id: me.username || base.id,
        clientProfileId: me.clientProfileId ?? base.clientProfileId,
        workerBioId: me.workerBioId ?? base.workerBioId,
        isWorker: Boolean(base.isWorker || me.workerBioId != null),
      });
    } catch {
      return normalizeUser(base);
    }
  };

  // Signs in against POST /Client/login/ and saves access, refresh, client_profile_id,
  // worker_bio_id, and is_worker in sessionStorage.
  const login = async (username, password) => {
    const session = loginFromApi(await requestToken({ username, password }));
    setAuthSession({
      access: session.access,
      refresh: session.refresh,
      clientProfileId: session.clientProfileId,
      workerBioId: session.workerBioId,
      isWorker: session.isWorker,
    });
    const local = findProfile(username) || {
      id: username,
      username,
      name: username,
      email: '',
      phone: '',
      city: '',
      accountType: 'individual',
      roles: session.isWorker ? ['client', 'worker'] : ['client'],
      activeRole: session.isWorker ? 'worker' : 'client',
    };
    const profile = await withBackendProfile(local, session);
    setUser(profile);
    return profile;
  };

  // Creates a client account (POST /Client/registration/), then signs the user in via POST /Client/login/.
  const register = async (form) => {
    const username = form.username.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();

    const created = await registerClient({
      username,
      email,
      password: form.password,
      first_name: firstName,
      last_name: lastName,
      phone_number: phone.replace(/[\s-]/g, ''),
    });

    const localFallback = {
      id: username,
      username,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`.trim(),
      email,
      phone,
      city: '',
      accountType: 'individual',
      clientProfileId: created?.id ?? null,
      profilePicture: created?.profile_picture ?? null,
      averageRating: Number(created?.average_rating) || 0,
      joinedAt: new Date().toISOString(),
      roles: ['client'],
      activeRole: 'client',
    };

    try {
      const session = loginFromApi(await requestToken({ username, password: form.password }));
      setAuthSession({
        access: session.access,
        refresh: session.refresh,
        clientProfileId: session.clientProfileId,
        workerBioId: session.workerBioId,
        isWorker: session.isWorker,
      });
      const profile = await withBackendProfile(localFallback, session);
      setUser(profile);
      return { user: profile, signedIn: true };
    } catch {
      const profile = normalizeUser(localFallback);
      writeUsers([...readUsers().filter((u) => u.id !== profile.id), profile]);
      return { user: profile, signedIn: false };
    }
  };

  // Calls POST /Client/logout/ with { refresh } and Bearer header, then clears sessionStorage.
  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh) {
        await logoutClient(refresh);
      }
    } catch {
      // Clear local session even if the server token was already expired or blacklisted.
    } finally {
      clearAuthSession();
      setUser(null);
    }
  }, []);

  const updateProfile = (updatedFields) => {
    setUser((prev) => (prev ? normalizeUser({ ...prev, ...updatedFields }) : prev));
  };

  const addRole = useCallback((newRole) => {
    setUser((prev) => {
      if (!prev) return prev;
      const roles = prev.roles.includes(newRole) ? prev.roles : [...prev.roles, newRole];
      return normalizeUser({
        ...prev,
        roles,
        activeRole: newRole,
        isWorker: newRole === 'worker' ? true : prev.isWorker,
      });
    });
  }, []);

  const switchRole = useCallback((newRole) => {
    setUser((prev) => {
      if (!prev || !prev.roles.includes(newRole) || prev.activeRole === newRole) return prev;
      return { ...prev, activeRole: newRole };
    });
  }, []);

  const getAllUsers = useCallback(() => readUsers(), []);

  const session = getAuthSession();
  const hasAccessToken = Boolean(session.access);
  const roles = user?.roles ?? (session.isWorker ? ['client', 'worker'] : []);
  const isWorker = Boolean(user?.isWorker || roles.includes('worker') || session.isWorker);
  const isAuthenticated = Boolean(user && hasAccessToken);

  const workerEntryPath = !isAuthenticated
    ? '/register?redirect=/become-worker'
    : isWorker
    ? '/worker/dashboard'
    : '/become-worker';

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.activeRole ?? null,
        roles,
        isWorker,
        isAuthenticated,
        hasRole: (r) => (r === 'worker' ? isWorker : roles.includes(r)),
        workerEntryPath,
        login,
        register,
        logout,
        updateProfile,
        addRole,
        switchRole,
        getAllUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
