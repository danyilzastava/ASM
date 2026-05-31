import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

// Auth pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';

// Main pages
import Dashboard from '@/pages/Dashboard';
import SupervisorDashboard from '@/pages/supervisor/SupervisorDashboard';

// Receiving
import ReceivingList from '@/pages/receiving/ReceivingList';
import ReceivingTask from '@/pages/receiving/ReceivingTask';

// Putaway
import PutawayList from '@/pages/putaway/PutawayList';
import PutawayTask from '@/pages/putaway/PutawayTask';

// Picking
import PickingList from '@/pages/picking/PickingList';
import PickingTask from '@/pages/picking/PickingTask';

// Transport
import TransportList from '@/pages/transport/TransportList';
import TransportTask from '@/pages/transport/TransportTask';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-wms-bg">
        <div className="w-6 h-6 border-2 border-wms-border border-t-wms-blue rounded-full animate-spin" />
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<Dashboard />} />
      <Route path="/supervisor" element={<SupervisorDashboard />} />

      <Route path="/receiving" element={<ReceivingTask />} />
      <Route path="/receiving/:id" element={<ReceivingTask />} />

      <Route path="/putaway" element={<PutawayList />} />
      <Route path="/putaway/:id" element={<PutawayTask />} />

      <Route path="/picking" element={<PickingList />} />
      <Route path="/picking/:id" element={<PickingTask />} />

      <Route path="/transport" element={<TransportList />} />
      <Route path="/transport/:id" element={<TransportTask />} />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;