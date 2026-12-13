
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function RoomDetails() {
  const { id } = useParams()

  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchRoom() {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id)
        .eq('is_available', true)
        .single()

      if (error) {
        console.error('Error fetching room:', error.message)
        setError('Room details could not be loaded.')
        setRoom(null)
      } else {
        setRoom(data)
      }

      setLoading(false)
    }

    fetchRoom()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07130F] flex items-center justify-center">
        <p className="text-[#D8AE60] text-lg">
          Loading room details...
        </p>
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="min-h-screen bg-[#07130F] flex flex-col items-center justify-center gap-5 px-6">
        <p className="text-[#F0A6A0] text-center">
          {error || 'Room not found.'}
        </p>

        <Link
          to="/rooms"
          className="text-[#D8AE60] hover:text-[#F0D49B] underline"
        >
          Back to Rooms
        </Link>
      </div>
    )
  }

  const minGuests = Number(room.min_guests ?? 1)
  const maxGuests = Number(room.max_guests ?? room.capacity ?? 1)
  const basePrice = Number(room.price_per_night ?? 0)

  return (
    <div className="min-h-screen bg-[#07130F]">

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 md:py-16">

        {/* Back to Rooms */}
        <Link
          to="/rooms"
          className="inline-flex items-center gap-2 text-[#D8AE60] text-sm hover:text-[#F0D49B] transition"
        >
          ← Back to Rooms
        </Link>

        {/* Room Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 mt-8 items-center">

          {/* Room Image */}
          <div className="relative">
            <img
              src={room.image_url}
              alt={room.room_name || room.room_type}
              className="w-full h-[350px] md:h-[500px] object-cover rounded-2xl border border-[#405447] shadow-2xl"
            />

            <div className="absolute bottom-5 left-5 bg-[#07130F]/90 border border-[#D8AE60]/40 rounded-lg px-4 py-2">
              <p className="text-[#D8AE60] text-xs tracking-widest uppercase">
                Room {room.room_number}
              </p>
            </div>
          </div>

          {/* Room Information */}
          <div className="flex flex-col justify-center">

            <p className="text-[#D8AE60] uppercase tracking-[0.25em] text-sm">
              {room.room_type}
            </p>

            <h1 className="text-4xl md:text-5xl font-serif text-[#F5F0E6] mt-4">
              {room.room_name || `${room.room_type} Room`}
            </h1>

            <div className="w-20 h-px bg-[#D8AE60] mt-6" />

            <p className="text-[#A9B8AA] leading-8 mt-6 text-base">
              {room.description}
            </p>

            {/* Room Information Card */}
            <div className="bg-[#101E18] border border-[#293B30] rounded-xl p-6 mt-8 space-y-6">

              <div className="flex justify-between items-center gap-4">
                <span className="text-[#A9B8AA]">
                  Room Number
                </span>

                <span className="font-medium text-[#F5F0E6]">
                  {room.room_number}
                </span>
              </div>

              <div className="border-t border-[#293B30]" />

              <div className="flex justify-between items-center gap-4">
                <span className="text-[#A9B8AA]">
                  Guest Capacity
                </span>

                <span className="font-medium text-[#F5F0E6]">
                  {minGuests}–{maxGuests} Guests
                </span>
              </div>

              <div className="border-t border-[#293B30]" />

              <div className="flex justify-between items-center gap-4">
                <span className="text-[#A9B8AA]">
                  Price per Night
                </span>

                <span className="text-xl font-semibold text-[#D8AE60]">
                  ₹{basePrice.toLocaleString('en-IN')}
                </span>
              </div>

            </div>

            {/* Pricing Information */}
            <p className="text-xs text-[#8C9C8F] mt-5 leading-6">
              Room pricing is fixed per night and does not change
              according to the number of guests, provided the
              room's maximum capacity is respected.
            </p>

            {/* Booking Button */}
            <Link
              to={`/book/${room.id}`}
              className="mt-8 text-center bg-gradient-to-r from-[#C99A45] to-[#E6BD70] hover:brightness-110 text-[#07130F] py-4 rounded-lg font-semibold tracking-wide transition duration-300"
            >
              Book This Room →
            </Link>

          </div>
        </div>
      </main>

      <Footer />

    </div>
  )
}

export default RoomDetails
