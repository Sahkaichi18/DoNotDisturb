
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function Account() {
  const [user, setUser] = useState(null)
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [reservationLoading, setReservationLoading] = useState(true)
  const [reservationError, setReservationError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    async function getAccountData() {
      const { data, error } = await supabase.auth.getUser()

      if (error || !data.user) {
        navigate('/login')
        return
      }

      setUser(data.user)
      setLoading(false)

      // Fetch this customer's reservations
      const { data: reservationData, error: fetchError } = await supabase
        .from('reservations')
        .select(`
          *,
          rooms (
            room_number,
            room_type,
            image_url
          )
        `)
        .eq('user_id', data.user.id)
        .order('created_at', { ascending: false })

      if (fetchError) {
        console.error('Error fetching reservations:', fetchError.message)
        setReservationError(
          'Unable to load your reservations. Please try again later.'
        )
      } else {
        setReservations(reservationData || [])
      }

      setReservationLoading(false)
    }

    getAccountData()
  }, [navigate])

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
      return
    }

    navigate('/')
  }

  // Cancel a pending reservation
  async function handleCancelReservation(reservationId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this reservation?'
    )

    if (!confirmed) return

    setCancellingId(reservationId)

    const { data, error } = await supabase.rpc(
      'cancel_reservation',
      { reservation_id: reservationId }
    )

    setCancellingId(null)

    if (error) {
      console.error('Cancellation error:', error.message)
      alert('Unable to cancel reservation: ' + error.message)
      return
    }

    if (!data) {
      alert(
        'This reservation cannot be cancelled. It may already be cancelled.'
      )
      return
    }

    setReservations((previousReservations) =>
      previousReservations.map((reservation) =>
        reservation.id === reservationId
          ? { ...reservation, status: 'cancelled' }
          : reservation
      )
    )

    alert('Your reservation has been cancelled successfully.')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F8F5]">
        <p className="text-gray-500">Loading your account...</p>
      </div>
    )
  }

  const fullName = user.user_metadata?.full_name || 'Guest'

  function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  function formatAmount(amount) {
    return Number(amount).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    })
  }

  function getStatusStyle(status) {
    if (status === 'confirmed') {
      return 'bg-green-100 text-green-800'
    }

    if (status === 'cancelled') {
      return 'bg-red-100 text-red-700'
    }

    return 'bg-yellow-100 text-yellow-800'
  }

  return (
    <div className="min-h-screen bg-[#F8F8F5]">

      {/* Header */}
      <header className="bg-white shadow-sm px-6 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="text-xl font-bold tracking-wide text-slate-800">
            DO NOT DISTURB
          </Link>

          <button
            onClick={handleLogout}
            className="text-sm text-red-600 hover:text-red-800 font-medium"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Account Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">

        <div className="mb-10">
          <p className="text-green-800 uppercase tracking-widest text-sm">
            My Account
          </p>

          <h1 className="text-3xl font-semibold text-slate-800 mt-2">
            Welcome, {fullName}!
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your account and hotel reservations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Sidebar */}
          <aside className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-slate-800 mb-5">
              Account Menu
            </h2>

            <nav className="space-y-4">
              <a href="#overview" className="block text-green-800 font-medium">
                Overview
              </a>

              <a href="#profile" className="block text-gray-600 hover:text-green-800">
                My Profile
              </a>

              <a href="#reservations" className="block text-gray-600 hover:text-green-800">
                My Reservations
              </a>

              <p className="text-gray-400">
                Invoices & Payments
              </p>

              <p className="text-gray-400">
                Change Password
              </p>

              <button
                onClick={handleLogout}
                className="text-red-600 hover:text-red-800"
              >
                Logout
              </button>
            </nav>
          </aside>

          {/* Main Dashboard */}
          <section className="md:col-span-2 space-y-8">

            {/* Profile Overview */}
            <div
              id="overview"
              className="bg-white rounded-xl shadow-sm p-8"
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-3">
                Account Overview
              </h2>

              <p className="text-gray-500 mb-8">
                Here are your account details.
              </p>

              <div id="profile" className="space-y-5">

                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-medium text-slate-800 mt-1">
                    {fullName}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Email Address</p>
                  <p className="font-medium text-slate-800 mt-1">
                    {user.email}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Phone Number</p>
                  <p className="font-medium text-slate-800 mt-1">
                    {user.user_metadata?.phone || 'Not provided'}
                  </p>
                </div>

              </div>
            </div>

            {/* My Reservations */}
            <div
              id="reservations"
              className="bg-white rounded-xl shadow-sm p-8"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">
                    My Reservations
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    View your hotel booking details.
                  </p>
                </div>

                <span className="bg-green-50 text-green-800 px-3 py-1 rounded-full text-sm">
                  {reservations.length} Bookings
                </span>
              </div>

              {reservationLoading ? (
                <p className="text-gray-500 py-6">
                  Loading your reservations...
                </p>
              ) : reservationError ? (
                <p className="text-red-600 py-6">
                  {reservationError}
                </p>
              ) : reservations.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-gray-600 mb-4">
                    You haven't made any reservations yet.
                  </p>

                  <Link
                    to="/"
                    className="inline-block bg-green-800 text-white px-5 py-2.5 rounded-md text-sm hover:bg-green-900 transition"
                  >
                    Explore Rooms
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {reservations.map((reservation) => (
                    <div
                      key={reservation.id}
                      className="border border-gray-200 rounded-lg p-5"
                    >
                      <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">

                        <div>
                          <h3 className="font-semibold text-slate-800 text-lg">
                            {reservation.rooms?.room_type || 'Hotel Room'}
                          </h3>

                          <p className="text-sm text-gray-500 mt-1">
                            Room No: {reservation.rooms?.room_number || 'N/A'}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            Booking ID: #{reservation.id}
                          </p>
                        </div>

                        <div>
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusStyle(reservation.status)}`}
                          >
                            {reservation.status}
                          </span>
                        </div>

                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">

                        <div>
                          <p className="text-gray-500">Check-in</p>
                          <p className="font-medium text-slate-800 mt-1">
                            {formatDate(reservation.check_in)}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-500">Check-out</p>
                          <p className="font-medium text-slate-800 mt-1">
                            {formatDate(reservation.check_out)}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-500">Guests</p>
                          <p className="font-medium text-slate-800 mt-1">
                            {reservation.guests}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-500">Total Nights</p>
                          <p className="font-medium text-slate-800 mt-1">
                            {reservation.total_nights}
                          </p>
                        </div>

                      </div>

                      <div className="border-t border-gray-100 mt-5 pt-4 flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          Total Amount
                        </p>

                        <p className="text-lg font-semibold text-green-800">
                          {formatAmount(reservation.total_amount)}
                        </p>
                      </div>

                      {/* Cancel Reservation Button */}
                      {reservation.status === 'pending' && (
                        <div className="mt-5">
                          <button
                            onClick={() => handleCancelReservation(reservation.id)}
                            disabled={cancellingId === reservation.id}
                            className="border border-red-500 text-red-600 px-4 py-2 rounded-md text-sm hover:bg-red-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {cancellingId === reservation.id
                              ? 'Cancelling...'
                              : 'Cancel Reservation'}
                          </button>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}
            </div>

          </section>
        </div>
      </main>
    </div>
  )
}

export default Account
