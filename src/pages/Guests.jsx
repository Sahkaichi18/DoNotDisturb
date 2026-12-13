
import { useEffect, useState } from 'react';
import { Users, RefreshCw } from 'lucide-react';
import { adminSupabase } from '../supabaseClient';

export default function Guests() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadGuests() {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await adminSupabase
        .from('reservations')
        .select('user_id, created_at');

      if (error) throw error;

      // Group reservations by customer ID.
      const grouped = {};

      (data || []).forEach(reservation => {
        const userId = reservation.user_id;

        if (!userId) return;

        if (!grouped[userId]) {
          grouped[userId] = {
            user_id: userId,
            reservations: 0,
            last_booking: reservation.created_at
          };
        }

        grouped[userId].reservations += 1;

        if (
          reservation.created_at &&
          (!grouped[userId].last_booking ||
            reservation.created_at > grouped[userId].last_booking)
        ) {
          grouped[userId].last_booking =
            reservation.created_at;
        }
      });

      setGuests(Object.values(grouped));

    } catch (err) {
      console.error('Guest loading error:', err);
      setError(err.message || 'Unable to load guests.');
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {
  let active = true;

  async function fetchGuests() {
    setError('');

    try {
      const { data, error } = await adminSupabase
        .from('reservations')
        .select('user_id, created_at');

      if (error) throw error;

      const grouped = {};

      (data || []).forEach(reservation => {
        const userId = reservation.user_id;

        if (!userId) return;

        if (!grouped[userId]) {
          grouped[userId] = {
            user_id: userId,
            reservations: 0,
            last_booking: reservation.created_at
          };
        }

        grouped[userId].reservations += 1;

        if (
          reservation.created_at &&
          (!grouped[userId].last_booking ||
            reservation.created_at > grouped[userId].last_booking)
        ) {
          grouped[userId].last_booking = reservation.created_at;
        }
      });

      if (active) {
        setGuests(Object.values(grouped));
      }
    } catch (err) {
      console.error('Guest loading error:', err);

      if (active) {
        setError(err.message || 'Unable to load guests.');
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  }

  fetchGuests();

  return () => {
    active = false;
  };
}, []);

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">HOTEL OPERATIONS</span>
          <h1>Guests</h1>
          <p>View customers who have made reservations.</p>
        </div>

        <button
          className="soft-btn"
          onClick={loadGuests}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total guests</span>
            <Users size={19} />
          </div>
          <strong className="stat-value">
            {guests.length}
          </strong>
          <span className="stat-note">
            Unique customer accounts with reservations
          </span>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Guest Records</h2>
            <p>Customer reservation information</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>CUSTOMER ID</th>
                <th>RESERVATIONS</th>
                <th>LAST BOOKING</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3" className="empty-cell">
                    Loading guests...
                  </td>
                </tr>
              ) : guests.length ? (
                guests.map(guest => (
                  <tr key={guest.user_id}>
                    <td>
                      {guest.user_id}
                    </td>
                    <td>
                      {guest.reservations}
                    </td>
                    <td>
                      {guest.last_booking
                        ? new Date(
                            guest.last_booking
                          ).toLocaleString('en-IN')
                        : '—'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="empty-cell">
                    No guest reservations found.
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
