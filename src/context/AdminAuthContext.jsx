import { createContext, useCallback, useContext, useState } from 'react';
import { usePlatform } from './PlatformContext';

const AdminAuthContext = createContext(null);

// Stored in sessionStorage per tab so Super Admin, Dispatcher, and Finance Admin
// can be tested simultaneously in separate browser tabs (NFR-6 & BR-10).
const SESSION_KEY = 'quickhire_v2_admin_session';

export function adminHomeForRole(role) {
  if (role === 'dispatcher') return '/admin/dispatch/alerts';
  if (role === 'finance') return '/admin/finance/payments';
  return '/admin/dashboard';
}

export function AdminAuthProvider({ children }) {
  const { staffAccounts } = usePlatform();

  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  });

  const login = useCallback(
    (username, password) => {
      const clean = String(username || '').trim().toLowerCase();
      const match = staffAccounts.find(
        (s) => s.username.toLowerCase() === clean && s.password === password && s.is_active
      );
      if (!match) return null;

      const next = {
        id: match.id,
        username: match.username,
        name: match.name,
        email: match.email,
        role: match.role, // 'super_admin' | 'dispatcher' | 'finance'
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      setSession(next);
      return next;
    },
    [staffAccounts]
  );

  const demoAdminLogin = useCallback(
    (role) => {
      const match = staffAccounts.find((s) => s.role === role && s.is_active);
      if (!match) return null;
      const next = {
        id: match.id,
        username: match.username,
        name: match.name,
        email: match.email,
        role: match.role,
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      setSession(next);
      return next;
    },
    [staffAccounts]
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const adminRole = session?.role ?? null;

  return (
    <AdminAuthContext.Provider
      value={{
        admin: session,
        adminRole,
        isAdminAuthenticated: !!session,
        isSuperAdmin: adminRole === 'super_admin',
        isDispatcher: adminRole === 'dispatcher',
        isFinanceAdmin: adminRole === 'finance',
        homePath: adminHomeForRole(adminRole),
        login,
        demoAdminLogin,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
