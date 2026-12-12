
import { useEffect, useState } from 'react';
import {
  BedDouble,
  CalendarDays,
  ArrowUpRight
} from 'lucide-react';

import { supabase } from '../supabaseClient';

export default function Dashboard() {
  const [stats, setStats] = useState({
    rooms: 0,
    available: 0,
    reservations: 0
  });

  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');

    try {
      const [roomsResult, reservationsResult] =
        await Promise.all([
          supabase
            .from('rooms')
            .select('id, is_available', {
              count: 'exact'
            }),

          supabase
            .from('reservations')
            .select('*', {
              count: 'exact'
            })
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

    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  const cards = [
    {
      label: 'Total rooms',
      value: stats.rooms,
      icon: BedDouble,
      note: `${stats.available} currently available`
    },
    {
      label: 'Reservations',
      value: stats.reservations,
      icon: CalendarDays,
      note: 'Total reservations'
    }
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Here's what's happening at your hotel.</p>
        </div>

        <button
          className="soft-btn"
          onClick={load}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh data'}
          <ArrowUpRight size={16} />
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon, note }) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <span className="stat-icon">
                <Icon size={19} />
              </span>
            </div>

            <strong className="stat-value">
              {value}
            </strong>

            <span className="stat-note">
              {note}
            </span>
          </div>
        ))}
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent reservations</h2>
            <p>Latest reservation records from Supabase</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>RESERVATION ID</th>
                <th>CREATED AT</th>
                <th>RECORD DETAILS</th>
              </tr>
            </thead>

            <tbody>
              {recent.map((reservation, index) => (
                <tr key={reservation.id ?? index}>
                  <td className="strong-cell">
                    #{String(reservation.id ?? index + 1).slice(0, 8)}
                  </td>

                  <td>
                    {reservation.created_at
                      ? new Date(reservation.created_at).toLocaleString()
                      : '—'}
                  </td>

                  <td>
                    <details>
                      <summary>View details</summary>
                      <pre style={{
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                        fontSize: '12px'
                      }}>
                        {JSON.stringify(reservation, null, 2)}
                      </pre>
                    </details>
                  </td>
                </tr>
              ))}

              {!loading && recent.length === 0 && (
                <tr>
                  <td colSpan="3" className="empty-cell">
                    No reservations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
