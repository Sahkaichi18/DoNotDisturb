
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  BedDouble,
  CalendarDays,
  RefreshCw,
  CheckCircle2,
  Clock,
  TrendingUp,
  Hotel,
  LogOut
} from 'lucide-react';

import { adminSupabase } from '../supabaseClient';

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    rooms: 0,
    available: 0,
    reservations: 0
  });

  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Fetch dashboard data from Supabase
  const load = useCallback(async () => {
    try {
      const [roomsResult, reservationsResult] = await Promise.all([
        adminSupabase
          .from('rooms')
          .select('id, is_available', { count: 'exact' }),

        adminSupabase
          .from('reservations')
          .select('*', { count: 'exact' })
          .order('created_at', { ascending: false })
          .limit(5)
      ]);

      if (roomsResult.error) {
        throw roomsResult.error;
      }

      if (reservationsResult.error) {
        throw reservationsResult.error;
      }

      const roomData = roomsResult.data || [];
      const reservationData = reservationsResult.data || [];

      setStats({
        rooms: roomsResult.count || 0,
        available: roomData.filter(
          room => room.is_available === true
        ).length,
        reservations: reservationsResult.count || 0
      });

      setRecent(reservationData);
      setError('');

    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data loading
  useEffect(() => {
    // Data updates happen after the asynchronous Supabase request.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Manual refresh button handler
  function handleRefresh() {
    setLoading(true);
    setError('');
    load();
  }

  // Admin logout handler
  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError('');

    try {
      const { error: logoutError } =
        await adminSupabase.auth.signOut();

      if (logoutError) {
        throw logoutError;
      }

      navigate('/admin/login', { replace: true });

    } catch (err) {
      console.error('Logout error:', err);
      setError(err.message || 'Unable to log out. Please try again.');
      setLoggingOut(false);
    }
  }

  const cards = [
    {
      label: 'Total Rooms',
      value: stats.rooms,
      icon: BedDouble,
      note: 'Rooms registered in the hotel'
    },
    {
      label: 'Available Rooms',
      value: stats.available,
      icon: CheckCircle2,
      note: 'Currently marked available'
    },
    {
      label: 'Total Reservations',
      value: stats.reservations,
      icon: CalendarDays,
      note: 'All reservation records'
    }
  ];

  function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatAmount(amount) {
    if (amount === null || amount === undefined) {
      return '—';
    }

    return Number(amount).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    });
  }

  return (
    <div className="dashboard-page">

      {/* PAGE HEADING */}
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            HOTEL OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p>
            Welcome to your hotel management workspace.
            Here's your latest overview.
          </p>
        </div>

        <div className="dashboard-heading-actions">
          <button
            type="button"
            className="dashboard-refresh"
            onClick={handleRefresh}
            disabled={loading || loggingOut}
          >
            <RefreshCw
              size={16}
              className={loading ? 'refresh-spinning' : ''}
            />

            {loading ? 'Refreshing...' : 'Refresh data'}
          </button>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={16} />

            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {/* WELCOME BANNER */}
      <section className="dashboard-welcome">
        <div>
          <span className="welcome-kicker">
            DO NOT DISTURB
          </span>

          <h2>
            Hospitality begins with
            <br />
            attention to detail.
          </h2>

          <p>
            Manage your rooms and reservations
            from one elegant workspace.
          </p>
        </div>

        <div className="welcome-icon">
          <Hotel size={58} strokeWidth={1.1} />
        </div>
      </section>

      {/* STATISTICS */}
      <div className="dashboard-stats">
        {cards.map(({ label, value, icon: Icon, note }, index) => (
          <div className="dashboard-stat-card" key={label}>

            <div className="dashboard-stat-top">
              <span>{label}</span>

              <div
                className={`dashboard-stat-icon ${
                  index === 1 ? 'green' : 'gold'
                }`}
              >
                <Icon size={21} />
              </div>
            </div>

            <strong className="dashboard-stat-value">
              {loading ? '—' : value}
            </strong>

            <span className="dashboard-stat-note">
              {note}
            </span>

          </div>
        ))}
      </div>

      {/* RECENT RESERVATIONS */}
      <section className="dashboard-panel">

        <div className="dashboard-panel-heading">
          <div>
            <span className="dashboard-eyebrow">
              LATEST ACTIVITY
            </span>

            <h2>Recent Reservations</h2>

            <p>
              The five most recently created reservation records.
            </p>
          </div>

          <div className="recent-icon">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="dashboard-table-wrap">
          <table className="dashboard-table">

            <thead>
              <tr>
                <th>BOOKING ID</th>
                <th>BOOKED ON</th>
                <th>CHECK-IN</th>
                <th>CHECK-OUT</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="dashboard-empty">
                    Loading reservations...
                  </td>
                </tr>
              )}

              {!loading && recent.map(reservation => (
                <tr key={reservation.id}>

                  <td className="dashboard-booking-id">
                    #{reservation.id}
                  </td>

                  <td>
                    {formatDate(reservation.created_at)}
                  </td>

                  <td>
                    {reservation.check_in || '—'}
                  </td>

                  <td>
                    {reservation.check_out || '—'}
                  </td>

                  <td className="dashboard-amount">
                    {formatAmount(reservation.total_amount)}
                  </td>

                  <td>
                    <span
                      className={`dashboard-status ${
                        reservation.status || 'pending'
                      }`}
                    >
                      {reservation.status || 'Pending'}
                    </span>
                  </td>

                </tr>
              ))}

              {!loading && recent.length === 0 && !error && (
                <tr>
                  <td colSpan="6" className="dashboard-empty">
                    <CalendarDays size={25} />
                    <span>No reservations found.</span>
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan="6" className="dashboard-empty">
                    Unable to load reservations.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="dashboard-panel-footer">
          <span>
            Showing up to 5 recent reservations
          </span>

          <Clock size={14} />
        </div>

      </section>

    </div>
  );
}
