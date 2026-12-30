import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import { PlatformProvider } from './context/PlatformContext';
import { AuthProvider } from './context/AuthContext';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { TeamProvider } from './context/TeamContext';
import { AdminAuthProvider } from './context/AdminAuthContext';

export default function App() {
  return (
    <PlatformProvider>
      <AuthProvider>
        <MarketplaceProvider>
          <TeamProvider>
            <AdminAuthProvider>
              <RouterProvider router={router} />
            </AdminAuthProvider>
          </TeamProvider>
        </MarketplaceProvider>
      </AuthProvider>
    </PlatformProvider>
  );
}
