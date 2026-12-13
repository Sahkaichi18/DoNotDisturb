
import DataManager from '../components/DataManager';

export default function Rooms() {
  return (
    <DataManager
      title="Rooms"
      subtitle="Manage your existing hotel room inventory."
      table="rooms"
      searchKey="room_number"
      orderBy="created_at"

      columns={[
        {
          key: 'room_number',
          label: 'ROOM NUMBER'
        },
        {
          key: 'room_type',
          label: 'ROOM TYPE'
        },
        {
          key: 'capacity',
          label: 'CAPACITY'
        },
        {
          key: 'price_per_night',
          label: 'PRICE / NIGHT',
          render: value =>
            `₹${Number(value || 0).toLocaleString('en-IN')}`
        },
        {
          key: 'is_available',
          label: 'AVAILABILITY',
          render: value => (
            <span className={`status ${value ? 'available' : 'unavailable'}`}>
              {value ? 'Available' : 'Unavailable'}
            </span>
          )
        },
        {
          key: 'description',
          label: 'DESCRIPTION'
        }
      ]}

      fields={[
        {
          name: 'room_number',
          label: 'Room number',
          required: true
        },
        {
          name: 'room_type',
          label: 'Room type',
          required: true,
          options: ['Standard', 'Deluxe', 'Premium Suite']
        },
        {
          name: 'description',
          label: 'Room description',
          wide: true
        },
        {
          name: 'capacity',
          label: 'Guest capacity',
          type: 'number',
          required: true
        },
        {
          name: 'price_per_night',
          label: 'Price per night (INR)',
          type: 'number',
          required: true
        },
        {
          name: 'image_url',
          label: 'Room image',
          type: 'image',
          wide: true
        },
        {
          name: 'is_available',
          label: 'Room availability',
          required: true,
          options: [
            { label: 'Available', value: true },
            { label: 'Unavailable', value: false }
          ],
          type: 'boolean'
        }
      ]}

      defaults={{
        room_number: '',
        room_type: 'Standard',
        description: '',
        capacity: 2,
        price_per_night: 2500,
        image_url: '',
        is_available: true
      }}
    />
  );
}
