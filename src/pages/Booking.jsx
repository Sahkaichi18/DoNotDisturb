
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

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

  // Cancel a reservation only when no payment attempt has started.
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
          color: '#D8AE60'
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
      <div className="min-h-screen bg-[#07130F] flex items-center justify-center">
        <p className="text-[#D8AE60] text-lg">
          Loading room information...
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

  const today = new Date().toLocaleDateString('en-CA')

  return (
    <div className="min-h-screen bg-[#07130F]">

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 md:py-16">

        {/* Back to Room Details */}
        <Link
          to={`/rooms/${room.id}`}
          className="inline-flex items-center gap-2 text-[#D8AE60] text-sm hover:text-[#F0D49B] transition"
        >
          ← Back to Room Details
        </Link>

        {/* Page Heading */}
        <div className="mt-7 mb-10">
          <p className="text-[#D8AE60] uppercase tracking-[0.25em] text-xs">
            Your luxury stay awaits
          </p>

          <h1 className="text-3xl md:text-4xl font-serif text-[#F5F0E6] mt-3">
            Complete Your Booking
          </h1>

          <p className="text-[#A9B8AA] mt-3">
            Choose your stay dates and number of guests.
          </p>

          <div className="w-20 h-px bg-[#D8AE60] mt-5" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">

          {/* Room Information */}
          <div className="bg-[#101E18] border border-[#293B30] rounded-2xl shadow-xl overflow-hidden">

            <div className="relative">
              <img
                src={room.image_url}
                alt={room.room_name || room.room_type}
                className="w-full h-64 md:h-80 object-cover"
              />

              <div className="absolute bottom-4 left-4 bg-[#07130F]/90 border border-[#D8AE60]/40 rounded-lg px-4 py-2">
                <p className="text-[#D8AE60] text-xs uppercase tracking-widest">
                  Room {room.room_number}
                </p>
              </div>
            </div>

            <div className="p-6 md:p-8">

              <p className="text-[#D8AE60] text-xs uppercase tracking-[0.2em] font-medium">
                {room.room_type}
              </p>

              <h2 className="text-2xl md:text-3xl font-serif text-[#F5F0E6] mt-3">
                {room.room_name || `${room.room_type} Room`}
              </h2>

              <p className="text-[#A9B8AA] text-sm mt-3 leading-7">
                {room.description}
              </p>

              <div className="border-t border-[#293B30] mt-6 pt-6">

                <div className="flex justify-between items-center gap-4">
                  <span className="text-[#A9B8AA] text-sm">
                    Guest Capacity
                  </span>

                  <span className="text-[#F5F0E6] text-sm font-medium">
                    {minGuests}–{maxGuests} people
                  </span>
                </div>

                <div className="flex justify-between items-center mt-5 gap-4">
                  <span className="text-[#A9B8AA] text-sm">
                    Price per Night
                  </span>

                  <span className="text-xl font-semibold text-[#D8AE60]">
                    ₹{basePrice.toLocaleString('en-IN')}
                  </span>
                </div>

              </div>

              <div className="bg-[#07130F] border border-[#405447] rounded-lg p-4 mt-7">
                <p className="text-xs text-[#A9B8AA] leading-6">
                  Enjoy your stay with our carefully designed rooms
                  and premium hospitality. Room pricing is fixed per
                  night, provided the maximum guest capacity is respected.
                </p>
              </div>

            </div>
          </div>

          {/* Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#101E18] border border-[#293B30] rounded-2xl shadow-xl p-6 md:p-8 space-y-6"
          >

            <div>
              <h2 className="text-2xl font-serif text-[#F5F0E6]">
                Reservation Details
              </h2>

              <p className="text-[#A9B8AA] text-sm mt-2">
                Enter your preferred stay information.
              </p>
            </div>

            {/* Check-in Date */}
            <div>
              <label
                htmlFor="checkIn"
                className="block text-sm font-medium text-[#E8DFC9] mb-2"
              >
                Check-in Date
              </label>

              <input
                id="checkIn"
                type="date"
                name="checkIn"
                min={today}
                value={formData.checkIn}
                onChange={handleChange}
                required
                className="w-full bg-[#07130F] border border-[#405447] rounded-lg px-4 py-3 text-[#F5F0E6] outline-none focus:border-[#D8AE60] transition [color-scheme:dark]"
              />
            </div>

            {/* Check-out Date */}
            <div>
              <label
                htmlFor="checkOut"
                className="block text-sm font-medium text-[#E8DFC9] mb-2"
              >
                Check-out Date
              </label>

              <input
                id="checkOut"
                type="date"
                name="checkOut"
                min={formData.checkIn || today}
                value={formData.checkOut}
                onChange={handleChange}
                required
                className="w-full bg-[#07130F] border border-[#405447] rounded-lg px-4 py-3 text-[#F5F0E6] outline-none focus:border-[#D8AE60] transition [color-scheme:dark]"
              />
            </div>

            {/* Number of Guests */}
            <div>
              <label
                htmlFor="guests"
                className="block text-sm font-medium text-[#E8DFC9] mb-2"
              >
                Number of Guests
              </label>

              <select
                id="guests"
                name="guests"
                value={formData.guests}
                onChange={handleChange}
                className="w-full bg-[#07130F] border border-[#405447] rounded-lg px-4 py-3 text-[#F5F0E6] outline-none focus:border-[#D8AE60] transition"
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

            {/* Price Breakdown */}
            <div className="bg-[#07130F] border border-[#405447] rounded-xl p-5 space-y-4">

              <h3 className="text-[#D8AE60] font-medium">
                Price Breakdown
              </h3>

              <div className="flex justify-between text-sm text-[#A9B8AA]">
                <span>Price per night</span>
                <span className="text-[#F5F0E6]">
                  ₹{basePrice.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-sm text-[#A9B8AA]">
                <span>Number of guests</span>
                <span className="text-[#F5F0E6]">
                  {selectedGuests}
                </span>
              </div>

              <div className="flex justify-between text-sm text-[#A9B8AA]">
                <span>Number of nights</span>
                <span className="text-[#F5F0E6]">
                  {totalNights}
                </span>
              </div>

              <div className="border-t border-[#405447] pt-4 flex justify-between items-center gap-3">
                <span className="font-medium text-[#F5F0E6]">
                  Estimated Total
                </span>

                <span className="text-xl md:text-2xl font-semibold text-[#D8AE60]">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

            </div>

            {/* Error / Status Message */}
            {bookingError && (
              <div className="text-sm text-[#F0A6A0] bg-[#2A1917] border border-[#68413B] rounded-lg p-4 leading-6">
                {bookingError}
              </div>
            )}

            {/* Payment Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-[#C99A45] to-[#E6BD70] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed text-[#07130F] py-4 rounded-lg font-semibold tracking-wide transition duration-300"
            >
              {submitting ? 'Processing...' : 'Proceed to Payment →'}
            </button>

            <p className="text-xs text-[#8C9C8F] text-center">
              <span className="text-[#D8AE60]">Secure checkout</span>
              {' '}powered by Razorpay Test Mode.
            </p>

          </form>
        </div>
      </main>

      <Footer />

    </div>
  )
}

export default Booking
