
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function RoomDetails() {
  const { id } = useParams()

  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchRoom() {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id)
        .eq('is_available', true)
        .single()

      if (error) {
        console.error('Error fetching room:', error.message)
        setError('Room details could not be loaded.')
      } else {
        setRoom(data)
      }

      setLoading(false)
    }

    fetchRoom()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading room details...</p>
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-600">
          {error || 'Room not found.'}
        </p>
        <Link to="/" className="text-green-800 underline">
          Back to Home
        </Link>
      </div>
    )
  }

  const minGuests = Number(room.min_guests ?? 1)
  const maxGuests = Number(room.max_guests ?? room.capacity ?? 1)
  const basePrice = Number(room.price_per_night ?? 0)

  return (
    <div className="min-h-screen bg-[#F8F8F5]">

      <header className="bg-white shadow-sm px-6 py-5">
        <div className="max-w-7xl mx-auto">
          <Link to="/" className="text-xl font-bold text-slate-800">
            DO NOT DISTURB
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">

        <Link
          to="/"
          className="text-green-800 text-sm hover:underline"
        >
          ← Back to Rooms
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-8">

          <div>
            <img
              src={room.image_url}
              alt={room.room_name || room.room_type}
              className="w-full h-[420px] object-cover rounded-2xl shadow-sm"
            />
          </div>

          <div className="flex flex-col justify-center">

            <p className="text-green-800 uppercase tracking-widest text-sm">
              {room.room_type}
            </p>

            <h1 className="text-3xl md:text-4xl font-semibold text-slate-800 mt-3">
              {room.room_name || `${room.room_type} Room`}
            </h1>

            <p className="text-gray-600 leading-relaxed mt-5">
              {room.description}
            </p>

            <div className="border-y border-gray-200 py-6 mt-7 space-y-5">

              <div className="flex justify-between">
                <span className="text-gray-500">Room Number</span>
                <span className="font-medium text-slate-800">
                  {room.room_number}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Guest Capacity</span>
                <span className="font-medium text-slate-800">
                  {minGuests}–{maxGuests} Guests
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Price per Night</span>
                <span className="font-semibold text-green-800">
                  ₹{basePrice.toLocaleString('en-IN')}
                </span>
              </div>

            </div>

            <p className="text-xs text-gray-500 mt-5 leading-relaxed">
              Room pricing is fixed per night and does not change
              according to the number of guests, provided the
              room's maximum capacity is respected.
            </p>

            <Link
              to={`/book/${room.id}`}
              className="mt-8 text-center bg-green-800 hover:bg-green-900 text-white py-3 rounded-lg font-medium transition"
            >
              Book Now
            </Link>

          </div>
        </div>
      </main>
    </div>
  )
}

export default RoomDetails
