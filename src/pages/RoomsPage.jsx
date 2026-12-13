
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function RoomsPage() {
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
      description: 'Comfortable spaces designed for a relaxing stay.',
      image: '/rooms/Standard/101.png'
    },
    {
      title: 'Deluxe Rooms',
      types: ['Deluxe'],
      description: 'Spacious rooms with elegant interiors and added comfort.',
      image: '/rooms/Deluxe/201.png'
    },
    {
      title: 'Premium Suites',
      types: ['Premium Suite', 'Premium'],
      description: 'Experience refined comfort in our premium suites.',
      image: '/rooms/Premium/301.png'
    }
  ]

  return (
    <div className="min-h-screen bg-[#07130F] text-[#F5F0E6]">
      <Navbar />

      {/* Page Hero */}
      <section className="relative bg-[#07130F] px-6 py-24 md:py-32 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#14291F] via-[#0B1B14] to-[#07130F]" />

        <div className="relative max-w-4xl mx-auto">
          <p className="uppercase tracking-[5px] text-sm text-[#D8AE60]">
            Accommodation
          </p>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold mt-6 leading-tight">
            Discover Our <span className="text-[#D8AE60]">Rooms</span>
          </h1>

          <div className="w-20 h-[2px] bg-[#D8AE60] mx-auto mt-8" />

          <p className="text-[#C5C9C1] max-w-2xl mx-auto mt-7 leading-relaxed text-base md:text-lg">
            Explore thoughtfully designed rooms and luxurious suites,
            created to make every stay comfortable, peaceful and memorable.
          </p>
        </div>
      </section>

      {/* Room Categories */}
      <section className="py-16 md:py-24 px-5 md:px-8 bg-[#07130F]">
        <div className="max-w-7xl mx-auto">

          {loading && (
            <p className="text-center text-[#D8AE60] py-16">
              Preparing your rooms...
            </p>
          )}

          {error && (
            <p className="text-center text-red-400 py-16">
              {error}
            </p>
          )}

          {!loading && !error && rooms.length === 0 && (
            <p className="text-center text-[#B7BDB5] py-16">
              No rooms are currently available.
            </p>
          )}

          {!loading && !error && roomGroups.map((group) => {
            const groupRooms = rooms.filter((room) =>
              group.types.includes(room.room_type)
            )

            if (groupRooms.length === 0) return null

            return (
              <div key={group.title} className="mb-24">

                {/* Category Header */}
                <div className="mb-9">
                  <p className="text-[#D8AE60] uppercase tracking-[3px] text-xs mb-3">
                    Explore the collection
                  </p>

                  <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6]">
                    {group.title}
                  </h2>

                  <p className="text-[#AEB8AE] mt-3 leading-relaxed">
                    {group.description}
                  </p>

                  <div className="w-16 h-[2px] bg-[#D8AE60] mt-5" />
                </div>

                {/* Category Image */}
                <div className="h-64 md:h-[420px] rounded-xl overflow-hidden mb-10 relative">
                  <img
                    src={group.image}
                    alt={group.title}
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#07130F]/70 via-transparent to-transparent" />

                  <h3 className="absolute bottom-7 left-7 text-2xl md:text-3xl text-white font-semibold">
                    {group.title}
                  </h3>
                </div>

                {/* Individual Rooms */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">

                  {groupRooms.map((room) => (
                    <div
                      key={room.id}
                      className="bg-[#101E18] border border-[#26392E] rounded-xl overflow-hidden hover:border-[#D8AE60]/70 transition duration-300 group"
                    >
                      <div className="h-60 overflow-hidden relative">
                        <img
                          src={room.image_url}
                          alt={room.room_name || room.room_type}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                        />

                        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition" />
                      </div>

                      <div className="p-6">

                        <p className="text-xs text-[#D8AE60] uppercase tracking-[2px] font-medium">
                          {room.room_type}
                        </p>

                        <h3 className="text-xl font-semibold text-[#F5F0E6] mt-2">
                          {room.room_name || `${room.room_type} Room`}
                        </h3>

                        <p className="text-[#AEB8AE] text-sm mt-3 leading-relaxed min-h-[48px]">
                          {room.description}
                        </p>

                        <div className="mt-5 space-y-2 text-sm text-[#C4C9C1]">
                          <p>
                            <span className="text-[#D8AE60]">Room Number:</span>{' '}
                            {room.room_number}
                          </p>

                          <p>
                            <span className="text-[#D8AE60]">Guests:</span>{' '}
                            {room.min_guests}–{room.max_guests} people
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-[#293B30]">

                          <div>
                            <p className="text-xs text-[#AEB8AE]">
                              Price per night
                            </p>

                            <p className="text-xl font-semibold text-[#D8AE60] mt-1">
                              ₹{Number(room.price_per_night).toLocaleString('en-IN')}
                            </p>
                          </div>

                          <Link
                            to={`/rooms/${room.id}`}
                            className="bg-[#D8AE60] text-[#07130F] px-4 py-3 rounded-md text-sm font-semibold hover:bg-[#E8C77F] transition"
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

      {/* Bottom Section */}
      <section className="bg-[#101E18] border-t border-[#293B30] py-20 px-6 text-center">
        <p className="uppercase tracking-[4px] text-xs text-[#D8AE60]">
          Your stay awaits
        </p>

        <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5">
          Found Your Perfect Room?
        </h2>

        <p className="text-[#AEB8AE] mt-5 max-w-xl mx-auto leading-relaxed">
          Choose your room and experience comfort, elegance and
          thoughtful hospitality with us.
        </p>

        <Link
          to="/"
          className="inline-block mt-8 border border-[#D8AE60] text-[#D8AE60] px-8 py-3 rounded-md hover:bg-[#D8AE60] hover:text-[#07130F] transition duration-300"
        >
          Back to Home
        </Link>
      </section>

      <Footer />
    </div>
  )
}

export default RoomsPage
