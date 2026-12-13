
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
  const [deletingId, setDeletingId] = useState(null)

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
      alert('This reservation cannot be cancelled.')
      return
    }

    setReservations(previous =>
      previous.map(reservation =>
        reservation.id === reservationId
          ? { ...reservation, status: 'cancelled' }
          : reservation
      )
    )

    alert('Your reservation has been cancelled successfully.')
  }

  async function handleDeleteReservation(reservationId) {
    const confirmed = window.confirm(
      'Permanently delete this cancelled reservation? This action cannot be undone.'
    )

    if (!confirmed) return

    setDeletingId(reservationId)

    const { data, error } = await supabase.rpc(
      'delete_cancelled_reservation',
      { reservation_id: reservationId }
    )

    setDeletingId(null)

    if (error) {
      console.error('Delete reservation error:', error.message)
      alert('Unable to delete reservation: ' + error.message)
      return
    }

    if (!data) {
      alert('This reservation cannot be deleted.')
      return
    }

    setReservations(previous =>
      previous.filter(reservation => reservation.id !== reservationId)
    )

    alert('Cancelled reservation deleted successfully.')
  }

  function formatDate(date) {
    if (!date) return 'N/A'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    })
  }

  function getStatusStyle(status) {
    if (status === 'confirmed') {
      return 'bg-[#183D2B] text-[#9AD5AA] border border-[#356C49]'
    }

    if (status === 'cancelled') {
      return 'bg-[#3A211F] text-[#F2A9A0] border border-[#75413B]'
    }

    return 'bg-[#3B321D] text-[#E9CC80] border border-[#76643B]'
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character])
  }

  function handlePrintInvoice(reservation) {
    if (reservation.payment_status !== 'paid') {
      alert('An invoice is available only for successfully paid bookings.')
      return
    }

    const invoiceWindow = window.open('', '_blank')

    if (!invoiceWindow) {
      alert('Please allow pop-ups to print your invoice.')
      return
    }

    const invoiceNumber = `DND-${reservation.id}`
    const customerName = user.user_metadata?.full_name || 'Guest'
    const roomType = reservation.rooms?.room_type || 'Hotel Room'
    const roomNumber = reservation.rooms?.room_number || 'N/A'

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${escapeHtml(invoiceNumber)}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            color: #1e293b;
            max-width: 800px;
            margin: auto;
          }
          h1 { color: #14532d; }
          .muted { color: #64748b; }
          .section { margin-top: 30px; }
          .row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .total {
            font-size: 20px;
            font-weight: bold;
            color: #14532d;
          }
          @media print {
            body { padding: 10px; }
          }
        </style>
      </head>
      <body>
        <h1>DO NOT DISTURB</h1>
        <p class="muted">YOUR COMFORT, OUR PRIORITY</p>

        <div class="section">
          <h2>Payment Invoice</h2>
          <p>Invoice Number: ${escapeHtml(invoiceNumber)}</p>
          <p>Booking ID: #${escapeHtml(reservation.id)}</p>
          <p>Invoice Date: ${escapeHtml(
            formatDate(reservation.paid_at || reservation.created_at?.slice(0, 10))
          )}</p>
        </div>

        <div class="section">
          <h3>Customer Details</h3>
          <p>${escapeHtml(customerName)}</p>
          <p>${escapeHtml(user.email)}</p>
        </div>

        <div class="section">
          <h3>Booking Details</h3>
          <div class="row">
            <span>Room Type</span>
            <strong>${escapeHtml(roomType)}</strong>
          </div>
          <div class="row">
            <span>Room Number</span>
            <strong>${escapeHtml(roomNumber)}</strong>
          </div>
          <div class="row">
            <span>Check-in</span>
            <strong>${escapeHtml(formatDate(reservation.check_in))}</strong>
          </div>
          <div class="row">
            <span>Check-out</span>
            <strong>${escapeHtml(formatDate(reservation.check_out))}</strong>
          </div>
          <div class="row">
            <span>Total Nights</span>
            <strong>${escapeHtml(reservation.total_nights)}</strong>
          </div>
        </div>

        <div class="section">
          <div class="row total">
            <span>Total Paid</span>
            <span>${escapeHtml(formatAmount(reservation.total_amount))}</span>
          </div>
          <p>Payment Status: PAID</p>
          <p>Payment ID: ${escapeHtml(reservation.razorpay_payment_id || 'N/A')}</p>
        </div>

        <div class="section muted">
          <p>Thank you for choosing DO NOT DISTURB.</p>
          <p>24 Coastal View Road, Worli, Mumbai, Maharashtra, India</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `)

    invoiceWindow.document.close()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07130F] flex items-center justify-center">
        <p className="text-[#D8AE60]">Loading your account...</p>
      </div>
    )
  }

  if (!user) return null

  const fullName = user.user_metadata?.full_name || 'Guest'

  const paidReservations = reservations.filter(
    reservation => reservation.payment_status === 'paid'
  )

  const confirmedReservations = reservations.filter(
    reservation => reservation.status === 'confirmed'
  )

  return (
    <div className="min-h-screen bg-[#07130F] text-[#F5F0E6]">

      {/* Header */}
      <header className="bg-[#050E0A] border-b border-[#293B30] px-5 md:px-8 py-5">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">

          <Link to="/" className="text-xl font-bold tracking-wide text-[#D8AE60]">
            DO NOT DISTURB
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="border border-[#D8AE60] text-[#D8AE60] px-4 py-2 rounded-md text-sm hover:bg-[#D8AE60] hover:text-[#07130F] transition"
            >
              ← Back to Home
            </Link>

            <button
              onClick={handleLogout}
              className="text-sm text-red-400 hover:text-red-300 font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Account Content */}
      <main className="max-w-7xl mx-auto px-5 md:px-8 py-12 md:py-16">

        {/* Welcome */}
        <div className="mb-10">
          <p className="text-[#D8AE60] uppercase tracking-[4px] text-sm">
            My Account
          </p>

          <h1 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-3">
            Welcome, {fullName}!
          </h1>

          <p className="text-[#AEB8AE] mt-3">
            Manage your account and hotel reservations.
          </p>
        </div>

        {/* Dashboard Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-9">

          <div className="bg-[#101E18] border border-[#304236] rounded-xl p-6">
            <p className="text-sm text-[#AEB8AE]">Total Bookings</p>
            <p className="text-3xl font-semibold text-[#D8AE60] mt-3">
              {reservations.length}
            </p>
          </div>

          <div className="bg-[#101E18] border border-[#304236] rounded-xl p-6">
            <p className="text-sm text-[#AEB8AE]">Confirmed Bookings</p>
            <p className="text-3xl font-semibold text-[#9AD5AA] mt-3">
              {confirmedReservations.length}
            </p>
          </div>

          <div className="bg-[#101E18] border border-[#304236] rounded-xl p-6">
            <p className="text-sm text-[#AEB8AE]">Successful Payments</p>
            <p className="text-3xl font-semibold text-[#D8AE60] mt-3">
              {paidReservations.length}
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Sidebar */}
          <aside className="bg-[#101E18] border border-[#304236] rounded-xl p-6 h-fit">
            <h2 className="font-semibold text-[#D8AE60] mb-6">
              Account Menu
            </h2>

            <nav className="space-y-5 text-sm">
              <a href="#overview" className="block text-[#D8AE60] hover:text-[#E8C77F]">
                Overview
              </a>

              <a href="#profile" className="block text-[#AEB8AE] hover:text-[#D8AE60]">
                My Profile
              </a>

              <a href="#reservations" className="block text-[#AEB8AE] hover:text-[#D8AE60]">
                My Reservations
              </a>

              <a href="#invoices" className="block text-[#AEB8AE] hover:text-[#D8AE60]">
                Invoices & Payments
              </a>

              <button
                onClick={handleLogout}
                className="block text-red-400 hover:text-red-300"
              >
                Logout
              </button>
            </nav>
          </aside>

          {/* Main Dashboard */}
          <section className="md:col-span-2 space-y-8">

            {/* Profile Overview */}
            <div id="overview" className="bg-[#101E18] border border-[#304236] rounded-xl p-7 md:p-8">
              <h2 className="text-xl font-semibold text-[#F5F0E6] mb-3">
                Account Overview
              </h2>

              <p className="text-[#AEB8AE] text-sm mb-8">
                Here are your account details.
              </p>

              <div id="profile" className="space-y-6">
                <div>
                  <p className="text-sm text-[#89968B]">Full Name</p>
                  <p className="font-medium text-[#F5F0E6] mt-2">{fullName}</p>
                </div>

                <div>
                  <p className="text-sm text-[#89968B]">Email Address</p>
                  <p className="font-medium text-[#F5F0E6] mt-2 break-all">{user.email}</p>
                </div>

                <div>
                  <p className="text-sm text-[#89968B]">Phone Number</p>
                  <p className="font-medium text-[#F5F0E6] mt-2">
                    {user.user_metadata?.phone || 'Not provided'}
                  </p>
                </div>
              </div>
            </div>

            {/* My Reservations */}
            <div id="reservations" className="bg-[#101E18] border border-[#304236] rounded-xl p-7 md:p-8">

              <div className="flex flex-wrap justify-between items-center gap-3 mb-7">
                <div>
                  <h2 className="text-xl font-semibold text-[#F5F0E6]">
                    My Reservations
                  </h2>
                  <p className="text-[#AEB8AE] text-sm mt-2">
                    View your hotel booking details.
                  </p>
                </div>

                <span className="bg-[#183D2B] text-[#9AD5AA] px-3 py-1 rounded-full text-sm">
                  {reservations.length} Bookings
                </span>
              </div>

              {reservationLoading ? (
                <p className="text-[#AEB8AE] py-6">
                  Loading your reservations...
                </p>
              ) : reservationError ? (
                <p className="text-red-400 py-6">{reservationError}</p>
              ) : reservations.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-[#AEB8AE] mb-5">
                    You haven't made any reservations yet.
                  </p>

                  <Link
                    to="/rooms"
                    className="inline-block bg-[#D8AE60] text-[#07130F] px-6 py-3 rounded-md text-sm font-semibold hover:bg-[#E8C77F] transition"
                  >
                    Explore Rooms
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {reservations.map(reservation => (
                    <div
                      key={reservation.id}
                      className="border border-[#304236] bg-[#0B1912] rounded-lg p-5 md:p-6"
                    >
                      <div className="flex flex-col sm:flex-row justify-between gap-3 mb-6">
                        <div>
                          <h3 className="font-semibold text-[#F5F0E6] text-lg">
                            {reservation.rooms?.room_type || 'Hotel Room'}
                          </h3>

                          <p className="text-sm text-[#AEB8AE] mt-2">
                            Room No: {reservation.rooms?.room_number || 'N/A'}
                          </p>

                          <p className="text-xs text-[#78877B] mt-2">
                            Booking ID: #{reservation.id}
                          </p>
                        </div>

                        <span className={`inline-block h-fit px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusStyle(reservation.status)}`}>
                          {reservation.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-5 text-sm">
                        <div>
                          <p className="text-[#89968B]">Check-in</p>
                          <p className="font-medium text-[#F5F0E6] mt-2">
                            {formatDate(reservation.check_in)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[#89968B]">Check-out</p>
                          <p className="font-medium text-[#F5F0E6] mt-2">
                            {formatDate(reservation.check_out)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[#89968B]">Guests</p>
                          <p className="font-medium text-[#F5F0E6] mt-2">
                            {reservation.guests}
                          </p>
                        </div>

                        <div>
                          <p className="text-[#89968B]">Total Nights</p>
                          <p className="font-medium text-[#F5F0E6] mt-2">
                            {reservation.total_nights}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-[#304236] mt-6 pt-5 flex justify-between items-center gap-3">
                        <p className="text-sm text-[#AEB8AE]">Total Amount</p>
                        <p className="text-lg font-semibold text-[#D8AE60]">
                          {formatAmount(reservation.total_amount)}
                        </p>
                      </div>

                      {reservation.status === 'pending' && (
                        <div className="mt-5">
                          <button
                            onClick={() => handleCancelReservation(reservation.id)}
                            disabled={cancellingId === reservation.id}
                            className="border border-red-400 text-red-400 px-4 py-2 rounded-md text-sm hover:bg-[#3A211F] transition disabled:opacity-50"
                          >
                            {cancellingId === reservation.id ? 'Cancelling...' : 'Cancel Reservation'}
                          </button>
                        </div>
                      )}

                      {reservation.status === 'cancelled' && (
                        <div className="mt-5">
                          <button
                            onClick={() => handleDeleteReservation(reservation.id)}
                            disabled={deletingId === reservation.id}
                            className="border border-red-400 text-red-400 px-4 py-2 rounded-md text-sm hover:bg-[#3A211F] transition disabled:opacity-50"
                          >
                            {deletingId === reservation.id ? 'Deleting...' : 'Delete Cancelled Reservation'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Invoices & Payments */}
            <div id="invoices" className="bg-[#101E18] border border-[#304236] rounded-xl p-7 md:p-8">

              <h2 className="text-xl font-semibold text-[#F5F0E6]">
                Invoices & Payments
              </h2>

              <p className="text-[#AEB8AE] text-sm mt-2 mb-7">
                View your payment history and print invoices.
              </p>

              {reservationLoading ? (
                <p className="text-[#AEB8AE] py-4">Loading payment details...</p>
              ) : paidReservations.length === 0 ? (
                <div className="text-center py-8 bg-[#0B1912] border border-[#304236] rounded-lg">
                  <p className="text-[#AEB8AE]">
                    No successful payments found yet.
                  </p>

                  <p className="text-sm text-[#78877B] mt-2">
                    Invoices will appear here after successful payments.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {paidReservations.map(reservation => (
                    <div
                      key={reservation.id}
                      className="border border-[#304236] bg-[#0B1912] rounded-lg p-5"
                    >
                      <div className="flex flex-col sm:flex-row justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-[#F5F0E6]">
                            {reservation.rooms?.room_type || 'Hotel Room'}
                          </h3>

                          <p className="text-sm text-[#AEB8AE] mt-2">
                            Booking ID: #{reservation.id}
                          </p>

                          <p className="text-sm text-[#AEB8AE] mt-2 break-all">
                            Payment ID: {reservation.razorpay_payment_id || 'N/A'}
                          </p>

                          <p className="text-sm text-[#AEB8AE] mt-2">
                            Paid on: {formatDate(reservation.paid_at?.slice(0, 10))}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <span className="inline-block bg-[#183D2B] text-[#9AD5AA] px-3 py-1 rounded-full text-xs font-medium">
                            Paid
                          </span>

                          <p className="font-semibold text-[#D8AE60] mt-3">
                            {formatAmount(reservation.total_amount)}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handlePrintInvoice(reservation)}
                        className="mt-5 border border-[#D8AE60] text-[#D8AE60] px-5 py-2.5 rounded-md text-sm hover:bg-[#D8AE60] hover:text-[#07130F] transition"
                      >
                        Print Invoice
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#293B30] bg-[#050E0A] py-7 px-5 text-center">
        <p className="text-sm text-[#89968B]">
          © {new Date().getFullYear()} DO NOT DISTURB. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default Account
