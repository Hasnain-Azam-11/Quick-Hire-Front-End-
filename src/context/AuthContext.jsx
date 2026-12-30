import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAuthSession,
  getAuthSession,
  onAuthFailure,
  setAuthSession,
} from '../api/token';
import { usePlatform } from './PlatformContext';

const AuthContext = createContext(null);

const USER_KEY = 'quickhire_user';
const USERS_KEY = 'quickhire_v2_users';

export const DEMO_USERS = [
  {
    id: 'ahmed_client',
    username: 'ahmed_client',
    firstName: 'Ahmed',
    lastName: 'Khan',
    name: 'Ahmed Khan',
    email: 'ahmed@quickhire.pk',
    phone: '0300-5551234',
    city: 'Lahore',
    clientProfileId: 101,
    password: 'password123',
    badge: 'Client',
    subtitle: 'Book Pro Team or Freelancer bidding',
  },
  {
    id: 'ali_team',
    username: 'ali_team',
    firstName: 'Ali',
    lastName: 'Raza',
    name: 'Ali Raza',
    email: 'ali.team@quickhire.pk',
    phone: '0300-1112233',
    city: 'Lahore',
    clientProfileId: 102,
    password: 'password123',
    badge: 'Team Worker',
    subtitle: 'Salaried Handyman (Lahore) · Auto-Assigned Pro Tasks',
  },
  {
    id: 'fatima_team',
    username: 'fatima_team',
    firstName: 'Fatima',
    lastName: 'Noor',
    name: 'Fatima Noor',
    email: 'fatima.team@quickhire.pk',
    phone: '0321-4455667',
    city: 'Lahore',
    clientProfileId: 103,
    password: 'password123',
    badge: 'Team Worker',
    subtitle: 'Salaried Cleaning (Lahore) · Rs. 38k/mo',
  },
  {
    id: 'bilal_free',
    username: 'bilal_free',
    firstName: 'Bilal',
    lastName: 'Ahmed',
    name: 'Bilal Ahmed',
    email: 'bilal.free@quickhire.pk',
    phone: '0301-9988112',
    city: 'Lahore',
    clientProfileId: 104,
    password: 'password123',
    badge: 'Freelancer',
    subtitle: 'Task-Based Handyman (Lahore) · 4.9★ · 15% Fee',
  },
  {
    id: 'usman_free',
    username: 'usman_free',
    firstName: 'Usman',
    lastName: 'Tariq',
    name: 'Usman Tariq',
    email: 'usman.free@quickhire.pk',
    phone: '0345-2233445',
    city: 'Lahore',
    clientProfileId: 105,
    password: 'password123',
    badge: 'Freelancer',
    subtitle: 'Task-Based Handyman (Lahore) · 4.6★ · 15% Fee',
  },
  {
    id: 'sana_pending',
    username: 'sana_pending',
    firstName: 'Sana',
    lastName: 'Malik',
    name: 'Sana Malik',
    email: 'sana@quickhire.pk',
    phone: '0312-7766554',
    city: 'Lahore',
    clientProfileId: 106,
    password: 'password123',
    badge: 'Pending Worker',
    subtitle: 'Waiting for Super Admin approval',
  },
];

function readUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY));
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch {
    // fallback to demo users
  }
  return DEMO_USERS;
}

function writeUsers(list) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Error saving users:', e);
  }
}

export function AuthProvider({ children }) {
  const { getWorkerByUserId } = usePlatform();

  const [user, setUser] = useState(() => {
    try {
      const session = getAuthSession();
      if (!session.access) return null;
      const cached = JSON.parse(sessionStorage.getItem(USER_KEY));
      return cached && typeof cached === 'object' ? cached : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    return onAuthFailure(() => setUser(null));
  }, []);

  // Derive live worker profile & role claims from PlatformContext (updates live when Super Admin approves!)
  const workerBio = user ? getWorkerByUserId(user.id || user.username) : null;
  const workerType = workerBio?.is_verified ? workerBio.worker_type : null; // 'team' | 'freelancer' | null
  const verificationStatus = workerBio?.verification_status ?? null; // 'pending' | 'approved' | 'rejected' | null
  const isApprovedWorker = Boolean(workerBio?.is_verified && workerType);

  const roles = useMemo(() => {
    if (!user) return [];
    return isApprovedWorker ? ['client', 'worker'] : ['client'];
  }, [user, isApprovedWorker]);

  // Keep sessionStorage synced with active user & live worker status
  useEffect(() => {
    if (!user) {
      sessionStorage.removeItem(USER_KEY);
      return;
    }
    const enriched = {
      ...user,
      roles,
      isWorker: isApprovedWorker,
      workerType,
      workerBioId: workerBio?.id ?? null,
      verificationStatus,
    };
    sessionStorage.setItem(USER_KEY, JSON.stringify(enriched));
    setAuthSession({
      clientProfileId: user.clientProfileId ?? null,
      workerBioId: workerBio?.id ?? null,
      isWorker: isApprovedWorker,
    });
  }, [user, roles, isApprovedWorker, workerType, workerBio?.id, verificationStatus]);

  const establishMockSession = useCallback(
    (account) => {
      const bio = getWorkerByUserId(account.id || account.username);
      const approved = Boolean(bio?.is_verified && bio?.worker_type);
      const mockAccess = `mock-jwt-access-${account.username}-${Date.now().toString(36)}`;
      const mockRefresh = `mock-jwt-refresh-${account.username}-${Date.now().toString(36)}`;

      setAuthSession({
        access: mockAccess,
        refresh: mockRefresh,
        clientProfileId: account.clientProfileId ?? 200,
        workerBioId: bio?.id ?? null,
        isWorker: approved,
      });

      const nextUser = {
        ...account,
        roles: approved ? ['client', 'worker'] : ['client'],
        activeRole: approved ? 'worker' : 'client',
        isWorker: approved,
        workerType: approved ? bio.worker_type : null,
        workerBioId: bio?.id ?? null,
        verificationStatus: bio?.verification_status ?? null,
      };
      sessionStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      return nextUser;
    },
    [getWorkerByUserId]
  );

  // Mock login (frontend-only mode — no backend call yet)
  const login = useCallback(
    async (username, password) => {
      const clean = String(username || '').trim().toLowerCase();
      const users = readUsers();
      const match = users.find((u) => u.username.toLowerCase() === clean);
      if (!match || (password && match.password && match.password !== password)) {
        const err = new Error('Incorrect username or password.');
        err.response = { status: 401, data: { detail: 'Incorrect username or password.' } };
        throw err;
      }
      return establishMockSession(match);
    },
    [establishMockSession]
  );

  const demoLogin = useCallback(
    (username) => {
      const users = readUsers();
      const match =
        users.find((u) => u.username === username) ||
        DEMO_USERS.find((u) => u.username === username);
      if (!match) return null;
      return establishMockSession(match);
    },
    [establishMockSession]
  );

  // Mock registration (creates Client account in localStorage & signs in tab sessionStorage)
  const register = useCallback(
    async (form) => {
      const username = form.username.trim().toLowerCase();
      const users = readUsers();
      if (users.some((u) => u.username.toLowerCase() === username)) {
        const err = new Error('Username already taken.');
        err.response = { status: 400, data: { username: ['This username is already taken.'] } };
        throw err;
      }

      const firstName = form.firstName.trim();
      const lastName = form.lastName.trim();
      const newAccount = {
        id: username,
        username,
        firstName,
        lastName,
        name: `${firstName} ${lastName}`.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: 'Lahore',
        clientProfileId: Math.floor(200 + Math.random() * 800),
        password: form.password,
        joinedAt: new Date().toISOString(),
        averageRating: 0,
      };

      writeUsers([...users, newAccount]);
      const signedUser = establishMockSession(newAccount);
      return { user: signedUser, signedIn: true };
    },
    [establishMockSession]
  );

  const logout = useCallback(async () => {
    clearAuthSession();
    setUser(null);
  }, []);

  const updateProfile = useCallback((updatedFields) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updatedFields };
      const users = readUsers();
      const exists = users.some((u) => u.username === next.username);
      if (exists) {
        writeUsers(users.map((u) => (u.username === next.username ? { ...u, ...updatedFields } : u)));
      }
      return next;
    });
  }, []);

  const switchRole = useCallback((newRole) => {
    setUser((prev) => (prev ? { ...prev, activeRole: newRole } : prev));
  }, []);

  const addRole = useCallback(() => {}, []);
  const getAllUsers = useCallback(() => readUsers(), []);

  const session = getAuthSession();
  const isAuthenticated = Boolean(user && session.access);
  const workerHomePath =
    workerType === 'team'
      ? '/worker/team'
      : workerType === 'freelancer'
      ? '/worker/freelancer'
      : '/become-worker';

  const workerEntryPath = !isAuthenticated
    ? '/register?redirect=/become-worker'
    : isApprovedWorker
    ? workerHomePath
    : '/become-worker';

  const hydratedUser = user
    ? {
        ...user,
        roles,
        isWorker: isApprovedWorker,
        workerType,
        workerBioId: workerBio?.id ?? null,
        verificationStatus,
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user: hydratedUser,
        workerBio,
        workerType,
        verificationStatus,
        role: hydratedUser?.activeRole ?? null,
        roles,
        isWorker: isApprovedWorker,
        isAuthenticated,
        hasRole: (r) => (r === 'worker' ? isApprovedWorker : roles.includes(r)),
        workerHomePath,
        workerEntryPath,
        login,
        demoLogin,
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
