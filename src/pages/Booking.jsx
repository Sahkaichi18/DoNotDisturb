
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Link, useNavigate, useParams } from 'react-router-dom'

function Booking() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    checkIn: '',
    checkOut: '',
    guests: '1'
  })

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
        setError('Room could not be found or is unavailable.')
      } else {
        setRoom(data)
        setFormData((previous) => ({
          ...previous,
          guests: String(data.min_guests ?? 1)
        }))
      }

      setLoading(false)
    }

    fetchRoom()
  }, [id])

  const minGuests = Number(room?.min_guests ?? 1)
  const maxGuests = Number(room?.max_guests ?? room?.capacity ?? 1)
  const basePrice = Number(room?.price_per_night ?? 0)
  const selectedGuests = Number(formData.guests)

  const totalNights =
    formData.checkIn &&
    formData.checkOut &&
    new Date(`${formData.checkOut}T00:00:00`) >
      new Date(`${formData.checkIn}T00:00:00`)
      ? Math.round(
          (new Date(`${formData.checkOut}T00:00:00`) -
            new Date(`${formData.checkIn}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        )
      : 0

  const totalAmount = totalNights * basePrice

  function handleChange(e) {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))

    setBookingError('')
  }

  // Load Razorpay Checkout.
  function loadRazorpayScript() {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }

      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'

      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)

      document.body.appendChild(script)
    })
  }

  // Cancel a reservation only when we know no payment attempt has started.
  async function cancelPendingReservation(reservationId) {
    const { error } = await supabase.rpc('cancel_reservation', {
      reservation_id: reservationId
    })

    if (error) {
      console.error('Could not cancel pending reservation:', error.message)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBookingError('')

    if (submitting) return

    if (!formData.checkIn || !formData.checkOut) {
      setBookingError('Please select both check-in and check-out dates.')
      return
    }

    const checkInDate = new Date(`${formData.checkIn}T00:00:00`)
    const checkOutDate = new Date(`${formData.checkOut}T00:00:00`)

    if (checkInDate < new Date(new Date().toDateString())) {
      setBookingError('Check-in date cannot be in the past.')
      return
    }

    if (checkOutDate <= checkInDate) {
      setBookingError('Check-out must be after check-in.')
      return
    }

    if (selectedGuests < minGuests || selectedGuests > maxGuests) {
      setBookingError(
        `This room accommodates ${minGuests} to ${maxGuests} guests.`
      )
      return
    }

    if (totalNights <= 0 || totalAmount <= 0) {
      setBookingError('Please select valid booking dates.')
      return
    }

    setSubmitting(true)

    let reservationId = null
    let checkoutOpened = false

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError || !user) {
        navigate('/login')
        return
      }

      // Step 1: Create a pending reservation.
      const { data: reservationData, error: bookingDbError } =
        await supabase.rpc('create_reservation', {
          p_room_id: room.id,
          p_check_in: formData.checkIn,
          p_check_out: formData.checkOut,
          p_guests: selectedGuests
        })

      if (bookingDbError) {
        console.error('Booking error:', bookingDbError)

        if (bookingDbError.code === '23P01') {
          setBookingError(
            'Sorry, this room is already reserved for some or all of those dates. Please choose different dates.'
          )
        } else {
          setBookingError(
            bookingDbError.message ||
              'Unable to create your reservation. Please try again.'
          )
        }

        return
      }

      reservationId = reservationData

      if (!reservationId) {
        setBookingError('Reservation could not be created.')
        return
      }

      // Step 2: Load Razorpay Checkout.
      const scriptLoaded = await loadRazorpayScript()

      if (!scriptLoaded) {
        await cancelPendingReservation(reservationId)
        reservationId = null

        setBookingError(
          'Razorpay Checkout could not be loaded. Please check your internet connection and try again.'
        )
        return
      }

      // Step 3: Create a Razorpay order through Supabase.
      const { data: orderData, error: orderError } =
        await supabase.functions.invoke('create-razorpay-order', {
          body: {
            reservationId: reservationId
          }
        })

      if (orderError || !orderData?.orderId || !orderData?.keyId) {
        console.error('Razorpay order error:', orderError || orderData)

        setBookingError(
          orderData?.error ||
            orderError?.message ||
            'Unable to start payment. Your reservation is still pending. Please check your account before trying again.'
        )
        return
      }

      // Step 4: Open Razorpay Checkout.
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'DO NOT DISTURB',
        description: `${room.room_name || room.room_type} - ${totalNights} night(s)`,
        order_id: orderData.orderId,

        prefill: {
          name: user.user_metadata?.full_name || '',
          email: user.email || '',
          contact: user.user_metadata?.phone || ''
        },

        theme: {
          color: '#166534'
        },

        handler: async function (response) {
          try {
            setBookingError('Verifying your payment...')

            // Step 5: Verify payment on the server.
            const {
              data: verificationData,
              error: verificationError
            } = await supabase.functions.invoke('verify-razorpay-payment', {
              body: {
                reservationId: reservationId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              }
            })

            if (
              verificationError ||
              verificationData?.success !== true
            ) {
              console.error(
                'Payment verification error:',
                verificationError || verificationData
              )

              setBookingError(
                'Payment verification could not be completed. Please do not pay again. Your reservation is still pending until the payment is checked. Contact support with your payment details.'
              )

              setSubmitting(false)
              return
            }

            // Step 6: Payment verified successfully.
            setSubmitting(false)

            navigate('/account', {
              state: { paymentSuccess: true }
            })
          } catch (verificationError) {
            console.error('Verification failed:', verificationError)

            setBookingError(
              'We could not verify your payment. Please do not pay again until your payment has been checked. Contact support with your payment details.'
            )

            setSubmitting(false)
          }
        },

        modal: {
          ondismiss: function () {
            setSubmitting(false)

            setBookingError(
              'Payment window closed. Your reservation remains pending until its payment status is checked. Please check your account before trying again.'
            )
          }
        }
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error)

        setSubmitting(false)

        setBookingError(
          response.error?.description ||
            'Payment failed. Your reservation remains pending. Please check its payment status before trying again.'
        )
      })

      razorpay.open()
      checkoutOpened = true
    } catch (err) {
      console.error('Unexpected booking error:', err)

      setBookingError(
        'Something went wrong while processing your booking. Please check your account before trying again.'
      )
    } finally {
      // Keep the button disabled while Razorpay Checkout is open.
      if (!checkoutOpened) {
        setSubmitting(false)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading room information...
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error || 'Room not found.'}</p>
        <Link to="/" className="text-green-800 underline">
          Back to Home
        </Link>
      </div>
    )
  }

  const today = new Date().toLocaleDateString('en-CA')

  return (
    <div className="min-h-screen bg-[#F8F8F5]">
      <header className="bg-white shadow-sm px-6 py-5">
        <div className="max-w-6xl mx-auto">
          <Link to="/" className="text-xl font-bold text-slate-800">
            DO NOT DISTURB
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <Link
          to={`/rooms/${room.id}`}
          className="text-green-800 text-sm hover:underline"
        >
          ← Back to Room Details
        </Link>

        <h1 className="text-3xl font-semibold text-slate-800 mt-6">
          Complete Your Booking
        </h1>

        <p className="text-gray-500 mt-2">
          Choose your stay dates and number of guests.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {/* Room information */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <img
              src={room.image_url}
              alt={room.room_name || room.room_type}
              className="w-full h-64 object-cover"
            />

            <div className="p-6">
              <p className="text-xs text-green-800 uppercase tracking-wider font-medium">
                {room.room_type}
              </p>

              <h2 className="text-2xl font-semibold text-slate-800 mt-1">
                {room.room_name || `${room.room_type} Room`}
              </h2>

              <p className="text-xs text-gray-500 mt-2">
                Room {room.room_number}
              </p>

              <p className="text-gray-500 text-sm mt-3">
                {room.description}
              </p>

              <p className="text-gray-600 text-sm mt-4">
                Guest capacity: {minGuests}–{maxGuests} people
              </p>

              <p className="text-green-800 font-semibold text-xl mt-4">
                ₹{basePrice.toLocaleString('en-IN')}
                <span className="text-sm text-gray-500 font-normal">
                  {' '}/ night
                </span>
              </p>
            </div>
          </div>

          {/* Booking form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-sm p-6 md:p-8 space-y-5"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              Reservation Details
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Check-in Date
              </label>

              <input
                type="date"
                name="checkIn"
                min={today}
                value={formData.checkIn}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-800"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Check-out Date
              </label>

              <input
                type="date"
                name="checkOut"
                min={formData.checkIn || today}
                value={formData.checkOut}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-800"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Guests
              </label>

              <select
                name="guests"
                value={formData.guests}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-800"
              >
                {Array.from(
                  { length: maxGuests - minGuests + 1 },
                  (_, index) => minGuests + index
                ).map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>

            {/* Price estimate */}
            <div className="bg-[#F8F8F5] rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Price Breakdown
              </p>

              <div className="flex justify-between text-sm text-gray-600">
                <span>Price per night</span>
                <span>₹{basePrice.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-600">
                <span>Number of guests</span>
                <span>{selectedGuests}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-600">
                <span>Number of nights</span>
                <span>{totalNights}</span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                <span className="font-medium text-slate-800">
                  Estimated Total
                </span>

                <span className="text-xl font-semibold text-green-800">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {bookingError && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
                {bookingError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-green-800 hover:bg-green-900 disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition"
            >
              {submitting ? 'Processing...' : 'Proceed to Payment'}
            </button>

            <p className="text-xs text-gray-500 text-center">
              Secure test payment powered by Razorpay.
            </p>
          </form>
        </div>
      </main>
    </div>
  )
}

export default Booking
