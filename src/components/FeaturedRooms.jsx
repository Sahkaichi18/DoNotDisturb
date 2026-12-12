
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Link } from 'react-router-dom'

function FeaturedRooms() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchRooms() {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_available', true)
        .order('room_number')

      if (error) {
        console.error('Error fetching rooms:', error.message)
        setError('Unable to load rooms. Please try again later.')
      } else {
        setRooms(data || [])
      }

      setLoading(false)
    }

    fetchRooms()
  }, [])

  const roomGroups = [
    {
      title: 'Standard Rooms',
      types: ['Standard'],
      description: 'Comfortable spaces designed for a relaxing stay.'
    },
    {
      title: 'Deluxe Rooms',
      types: ['Deluxe'],
      description: 'Spacious rooms with elegant interiors and added comfort.'
    },
    {
      title: 'Premium Suites',
      types: ['Premium Suite', 'Premium'],
      description: 'Experience refined comfort in our premium suites.'
    }
  ]

  return (
    <section
      id="rooms"
      className="py-20 md:py-24 px-6 bg-[#07130F] text-[#F5F0E7]"
    >
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-14">

          <div>
            <p className="text-[#D8AE60] uppercase tracking-[5px] text-xs font-medium mb-4">
              Our Rooms
            </p>

            <h2 className="text-4xl md:text-5xl font-serif font-medium text-[#F5F0E7]">
              Comfort Meets Elegance
            </h2>

            <p className="text-gray-400 mt-4 max-w-xl leading-relaxed">
              Discover thoughtfully designed spaces where luxury,
              comfort and exceptional hospitality come together.
            </p>
          </div>

          <Link
            to="/rooms"
            className="text-[#D8AE60] hover:text-[#F0CC83] font-medium transition border-b border-[#D8AE60] pb-2 w-fit"
          >
            View All Rooms <span className="ml-2">→</span>
          </Link>

        </div>

        {/* Loading */}
        {loading && (
          <p className="text-center text-gray-400 py-16">
            Loading our rooms...
          </p>
        )}

        {/* Error */}
        {error && (
          <p className="text-center text-red-400 py-16">
            {error}
          </p>
        )}

        {/* Empty State */}
        {!loading && !error && rooms.length === 0 && (
          <p className="text-center text-gray-400 py-16">
            No rooms are currently available.
          </p>
        )}

        {/* Room Categories */}
        {!loading && !error && roomGroups.map((group) => {
          const groupRooms = rooms.filter((room) =>
            group.types.includes(room.room_type)
          )

          if (groupRooms.length === 0) return null

          return (
            <div key={group.title} className="mb-16 last:mb-0">

              {/* Category Heading */}
              <div className="mb-8">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-8 h-px bg-[#C99A45]" />

                  <p className="text-[#D8AE60] uppercase tracking-[3px] text-xs">
                    {group.title}
                  </p>
                </div>

                <p className="text-gray-400 text-sm">
                  {group.description}
                </p>
              </div>

              {/* Room Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">

                {groupRooms.map((room) => (
                  <div
                    key={room.id}
                    className="group bg-[#101E18] border border-white/10 rounded-xl overflow-hidden hover:border-[#C99A45]/60 hover:-translate-y-1 transition-all duration-300"
                  >

                    {/* Room Image */}
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={room.image_url}
                        alt={`${room.room_name} - ${room.room_type}`}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                      <span className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm border border-[#D8AE60]/50 text-[#F0CC83] px-3 py-1 rounded-md text-xs uppercase tracking-wider">
                        {room.room_type}
                      </span>
                    </div>

                    {/* Room Information */}
                    <div className="p-6">

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-serif font-semibold text-[#F5F0E7]">
                            {room.room_name || `${room.room_type} Room`}
                          </h3>

                          <p className="text-gray-500 text-xs mt-2">
                            Room No. {room.room_number}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[#D8AE60] font-semibold text-lg">
                            ₹{Number(room.price_per_night).toLocaleString('en-IN')}
                          </p>

                          <p className="text-gray-500 text-xs">
                            per night
                          </p>
                        </div>
                      </div>

                      <p className="text-gray-400 text-sm mt-4 leading-relaxed min-h-[60px]">
                        {room.description}
                      </p>

                      {/* Room Details */}
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 text-xs text-gray-400">
                        <span className="flex items-center gap-2">
                          <span className="text-[#D8AE60]">♙</span>
                          {room.min_guests}–{room.max_guests} Guests
                        </span>

                        <span className="flex items-center gap-2">
                          <span className="text-[#D8AE60]">▣</span>
                          Room {room.room_number}
                        </span>
                      </div>

                      {/* Button */}
                      <div className="border-t border-white/10 mt-6 pt-5">
                        <Link
                          to={`/rooms/${room.id}`}
                          className="flex items-center justify-center gap-3 w-full bg-gradient-to-r from-[#C99A45] to-[#E6BD70] hover:from-[#D8AA55] hover:to-[#F0CC83] text-[#10180F] py-3 rounded-lg text-sm font-semibold transition duration-300"
                        >
                          View Details
                          <span>→</span>
                        </Link>
                      </div>

                    </div>
                  </div>
                ))}

              </div>
            </div>
          )
        })}

        {/* Bottom CTA */}
        {!loading && !error && rooms.length > 0 && (
          <div className="text-center mt-16">
            <p className="text-gray-400 mb-5">
              Find the perfect room for your next stay.
            </p>

            <Link
              to="/rooms"
              className="inline-block border border-[#C99A45] text-[#D8AE60] hover:bg-[#C99A45] hover:text-[#07130F] px-8 py-3 rounded-lg font-medium transition duration-300"
            >
              Explore All Rooms →
            </Link>
          </div>
        )}

      </div>
    </section>
  )
}

export default FeaturedRooms
