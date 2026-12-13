
import DataManager from '../components/DataManager';
import { adminSupabase } from '../supabaseClient';

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

async function updateBooking({ id, payload }) {
  const { data, error } = await adminSupabase.rpc(
    'admin_update_reservation_status',
    {
      reservation_id: id,
      new_status: payload.status
    }
  );

  if (error) throw error;

  if (data !== true) {
    throw new Error(
      'Booking was not updated. Please refresh and try again.'
    );
  }
}

export default function Bookings() {
  return (
    <DataManager
      title="Bookings"
      subtitle="View and manage customer reservations."
      table="reservations"
      searchKey="status"
      allowCreate={false}
      allowDelete={false}
      allowEdit={true}
      orderBy="created_at"
      onSave={updateBooking}

      columns={[
        {
          key: 'id',
          label: 'BOOKING ID'
        },
        {
          key: 'user_id',
          label: 'CUSTOMER ID',
          render: value =>
            value ? String(value).slice(0, 8) : '—'
        },
        {
          key: 'room_id',
          label: 'ROOM ID'
        },
        {
          key: 'check_in',
          label: 'CHECK IN'
        },
        {
          key: 'check_out',
          label: 'CHECK OUT'
        },
        {
          key: 'guests',
          label: 'GUESTS'
        },
        {
          key: 'total_nights',
          label: 'NIGHTS'
        },
        {
          key: 'total_amount',
          label: 'AMOUNT',
          render: money
        },
        {
          key: 'status',
          label: 'STATUS',
          render: value => (
            <span className={`status ${value}`}>
              {value || '—'}
            </span>
          )
        }
      ]}

      fields={[
        {
          name: 'status',
          label: 'Reservation Status',
          required: true,
          options: [
            'pending',
            'confirmed',
            'cancelled'
          ]
        }
      ]}

      defaults={{
        status: ''
      }}
    />
  );
}
