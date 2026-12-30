import { createBrowserRouter, Navigate } from 'react-router-dom';

// ===== ROOT WRAPPER WITH FLOATING DEMO ROLE SWITCHER =====
import RootShell from './layouts/RootShell';

// ===== PUBLIC PAGES =====
import Landing from './pages/Landing';
import SignIn from './pages/SignIn';
import Register from './pages/Register';
import CategoryPage from './pages/CategoryPage';
import BecomeWorker from './pages/BecomeWorker';
import PublicLayout from './layouts/PublicLayout';

// ===== CLIENT PAGES (Unified Service Requests & Tracking) =====
import Profile from './pages/Profile';
import MyRequests from './pages/MyRequests';
import PostCustomJob from './pages/PostCustomJob';
import TeamRequestStatus from './pages/TeamRequestStatus';

// ===== WORKER PAGES (Dual Tracks: Team Member vs Freelancer) =====
import WorkerLayout from './layouts/WorkerLayout';
import TeamWorkerDashboard from './pages/worker/TeamWorkerDashboard';
import FreelancerDashboard from './pages/worker/FreelancerDashboard';
import WorkerFinance from './pages/worker/WorkerFinance';

// ===== GUARDS =====
import ProtectedRoute from './components/ProtectedRoute';
import DashboardRedirect from './components/DashboardRedirect';

// ===== ADMIN PAGES (3 Role-Based Panels: Super Admin, Dispatcher, Finance Admin) =====
import AdminLayout from './layouts/AdminLayout';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import AdminSignIn from './pages/admin/AdminSignIn';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminWorkerApprovals from './pages/admin/AdminWorkerApprovals';
import AdminCategories from './pages/admin/AdminCategories';
import AdminStaff from './pages/admin/AdminStaff';
import AdminDispatchAlerts from './pages/admin/AdminDispatchAlerts';
import AdminDispatchLive from './pages/admin/AdminDispatchLive';
import AdminFinancePayments from './pages/admin/AdminFinancePayments';
import AdminFinanceDues from './pages/admin/AdminFinanceDues';
import AdminFinancePayouts from './pages/admin/AdminFinancePayouts';

export const router = createBrowserRouter([
  {
    element: <RootShell />,
    children: [
      // ============================
      // 1. PUBLIC ROUTES (No public worker directory — BR-1 Anti-Leakage)
      // ============================
      { path: '/', element: <Landing /> },
      { path: '/login', element: <SignIn /> },
      { path: '/sign-in', element: <SignIn /> },
      { path: '/register', element: <Register /> },
      { path: '/dashboard', element: <DashboardRedirect /> },
      { path: '/categories/:categorySlug', element: <CategoryPage /> },
      {
        // Worker Onboarding & Verification Gate (Pending until Super Admin classifies as Team or Freelancer)
        element: <ProtectedRoute guestRedirect="/register?redirect=/become-worker" />,
        children: [{ path: '/become-worker', element: <BecomeWorker /> }],
      },

      // ============================
      // 2. CLIENT ROUTES (Unified Request, Anonymous Bids, Cash Proof, Review)
      // ============================
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <PublicLayout />,
            children: [
              { path: '/profile', element: <Profile /> },
              { path: '/my-requests', element: <MyRequests /> },
              { path: '/post-job', element: <PostCustomJob /> },
              { path: '/requests/:id', element: <TeamRequestStatus /> },
            ],
          },
        ],
      },

      // ============================
      // 3. WORKER ROUTES (Strictly Track-Separated: Team vs Freelancer)
      // ============================
      {
        element: <ProtectedRoute allowedRole="worker" />,
        children: [
          {
            path: '/worker',
            element: <WorkerLayout />,
            children: [
              {
                element: <ProtectedRoute allowedRole="worker" allowedWorkerType="team" />,
                children: [{ path: 'team', element: <TeamWorkerDashboard /> }],
              },
              {
                element: <ProtectedRoute allowedRole="worker" allowedWorkerType="freelancer" />,
                children: [{ path: 'freelancer', element: <FreelancerDashboard /> }],
              },
              { path: 'finance', element: <WorkerFinance /> },
              { index: true, element: <DashboardRedirect /> },
              { path: '*', element: <DashboardRedirect /> },
            ],
          },
        ],
      },

      // ============================
      // 4. ROLE-BASED ADMIN PORTAL (BR-10: Super Admin, Dispatcher, Finance Admin)
      // ============================
      { path: '/admin/login', element: <AdminSignIn /> },
      {
        element: <AdminProtectedRoute />,
        children: [
          {
            path: '/admin',
            element: <AdminLayout />,
            children: [
              // Super Admin Only
              {
                element: <AdminProtectedRoute allowedRoles={['super_admin']} />,
                children: [
                  { path: 'dashboard', element: <AdminDashboard /> },
                  { path: 'workers', element: <AdminWorkerApprovals /> },
                  { path: 'categories', element: <AdminCategories /> },
                  { path: 'staff', element: <AdminStaff /> },
                ],
              },
              // Dispatcher (+ Super Admin override)
              {
                element: <AdminProtectedRoute allowedRoles={['super_admin', 'dispatcher']} />,
                children: [
                  { path: 'dispatch/alerts', element: <AdminDispatchAlerts /> },
                  { path: 'dispatch/live', element: <AdminDispatchLive /> },
                ],
              },
              // Finance Admin (+ Super Admin override)
              {
                element: <AdminProtectedRoute allowedRoles={['super_admin', 'finance']} />,
                children: [
                  { path: 'finance/payments', element: <AdminFinancePayments /> },
                  { path: 'finance/dues', element: <AdminFinanceDues /> },
                  { path: 'finance/payouts', element: <AdminFinancePayouts /> },
                ],
              },
              { index: true, element: <Navigate to="/admin/dashboard" replace /> },
              { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
            ],
          },
        ],
      },

      // ============================
      // 5. FALLBACK
      // ============================
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
