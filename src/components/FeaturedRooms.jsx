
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
        setRooms(data)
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
    <section id="rooms" className="py-20 px-6 bg-[#F8F8F5]">
      <div className="max-w-7xl mx-auto">

        <div className="text-center mb-14">
          <p className="text-green-800 uppercase tracking-[3px] text-sm font-medium">
            Accommodation
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold text-slate-800 mt-3">
            Discover Our Rooms
          </h2>

          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Thoughtfully designed spaces that bring together comfort,
            elegance and exceptional hospitality.
          </p>
        </div>

        {loading && (
          <p className="text-center text-gray-500">Loading rooms...</p>
        )}

        {error && (
          <p className="text-center text-red-600">{error}</p>
        )}

        {!loading && !error && rooms.length === 0 && (
          <p className="text-center text-gray-500">
            No rooms are currently available.
          </p>
        )}

        {!loading && !error && roomGroups.map((group) => {
          const groupRooms = rooms.filter((room) =>
            group.types.includes(room.room_type)
          )

          if (groupRooms.length === 0) return null

          return (
            <div key={group.title} className="mb-16">

              <div className="mb-8">
                <h3 className="text-2xl md:text-3xl font-semibold text-slate-800">
                  {group.title}
                </h3>

                <p className="text-gray-500 mt-2">
                  {group.description}
                </p>

                <div className="w-16 h-1 bg-green-800 mt-4 rounded-full"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                {groupRooms.map((room) => (
                  <div
                    key={room.id}
                    className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition duration-300"
                  >
                    <div className="h-60 overflow-hidden">
                      <img
                        src={room.image_url}
                        alt={`${room.room_name} - ${room.room_type}`}
                        className="w-full h-full object-cover hover:scale-105 transition duration-500"
                      />
                    </div>

                    <div className="p-6">

                      <p className="text-xs text-green-800 uppercase tracking-wider font-medium">
                        {room.room_type}
                      </p>

                      <h4 className="text-xl font-semibold text-slate-800 mt-1">
                        {room.room_name || `${room.room_type} Room`}
                      </h4>

                      <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                        {room.description}
                      </p>

                      <p className="text-xs text-gray-500 mt-4">
                        Room {room.room_number}
                      </p>

                      <p className="text-sm text-gray-600 mt-2">
                        <span className="font-medium text-slate-700">
                          Guests:
                        </span>{' '}
                        {room.min_guests}–{room.max_guests} people
                      </p>

                      <div className="flex items-center justify-between mt-7 pt-5 border-t border-gray-100">
                        <div>
                          <p className="text-xs text-gray-500">
                            Starting from
                          </p>

                          <p className="text-xl font-semibold text-green-800">
                            ₹{Number(room.price_per_night).toLocaleString('en-IN')}
                            <span className="text-xs text-gray-500 font-normal">
                              {' '}/ night
                            </span>
                          </p>
                        </div>

                        <Link
                          to={`/rooms/${room.id}`}
                          className="border border-green-800 text-green-800 px-4 py-2 rounded-md text-sm hover:bg-green-800 hover:text-white transition"
                        >
                          View Details
                        </Link>
                      </div>

                    </div>
                  </div>
                ))}

              </div>
            </div>
          )
        })}

      </div>
    </section>
  )
}

export default FeaturedRooms
