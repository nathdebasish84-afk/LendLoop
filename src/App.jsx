import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { Layout } from './components/Layout';
import { ToastProvider } from './components/ToastProvider';
import { Toast } from './components/Toast';
import { useLoanStore } from './store/useLoanStore';

// Screens
import { Dashboard } from './screens/Dashboard';
import { AddEditLoan } from './screens/AddEditLoan';
import { LoanDetail } from './screens/LoanDetail';
import { History } from './screens/History';
import { Settings } from './screens/Settings';
import { Onboarding } from './screens/Onboarding';
import { Auth } from './screens/Auth';

export default function App() {
  const { init } = useLoanStore();
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      init(); // Load data from Supabase once logged in
    }
  }, [session, init]);

  const showOnboarding = !!session && !onboardingDismissed && !localStorage.getItem('lendloop_onboarding_done');

  // Notifications logic disabled
  useEffect(() => {
    // Notification feature removed
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="w-4 h-4 bg-lime rounded-full animate-ping"></div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <BrowserRouter>
        {!session ? (
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        ) : showOnboarding ? (
          <Routes>
            <Route path="*" element={<Onboarding onComplete={() => setOnboardingDismissed(true)} />} />
          </Routes>
        ) : (
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/add" element={<AddEditLoan />} />
              <Route path="/loan/:id" element={<LoanDetail />} />
              <Route path="/loan/:id/edit" element={<AddEditLoan />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        )}
        <Toast />
      </BrowserRouter>
    </ToastProvider>
  );
}
