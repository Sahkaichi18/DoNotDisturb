
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { supabase } from './supabaseClient';

import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Bookings from './pages/Bookings';
import Guests from './pages/Guests';
import Layout from './components/Layout';
import Messages from './pages/Messages';
import './Admin.css';

function Protected({ session, isAdmin, children }) {
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/admin/login?unauthorized=1" replace />;
  return children;
}

export default function AdminPanel() {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  async function verifyAdmin(currentSession) {
    if (!currentSession) {
      setIsAdmin(false);
      setChecking(false);
      return;
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', currentSession.user.id)
      .maybeSingle();

    setIsAdmin(!error && Boolean(data));
    setChecking(false);
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      await verifyAdmin(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setChecking(true);
        setTimeout(() => {
          if (mounted) verifyAdmin(nextSession);
        }, 0);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return <div className="loading-screen">Loading Hotel Admin...</div>;
  }

  
  return (
  <Routes>
    <Route
      path="login"
      element={
        session && isAdmin
          ? <Navigate to="/admin" replace />
          : <AdminLogin />
      }
    />

    <Route
      path=""
      element={
        <Protected session={session} isAdmin={isAdmin}>
          <Layout session={session} />
        </Protected>
      }
    >
      <Route index element={<Dashboard />} />
      <Route path="rooms" element={<Rooms />} />
      <Route path="bookings" element={<Bookings />} />
      <Route path="guests" element={<Guests />} />
      <Route path="messages" element={<Messages />} />
    </Route>
  </Routes>
   );

}
