
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setMessage('Please enter your email address.')
      setSuccess(false)
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setMessage('Please enter a valid email address.')
      setSuccess(false)
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${window.location.origin}/reset-password`
        }
      )

      if (error) {
        setMessage(error.message)
        setSuccess(false)
        return
      }

      setMessage(
        'If an account exists for this email, a password reset link will be sent.'
      )
      setSuccess(true)
    } catch {
      setMessage('Something went wrong. Please try again.')
      setSuccess(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#07130F] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-[#101E18] border border-[#293B30] rounded-2xl shadow-2xl p-8 md:p-10">

        <div className="text-center mb-10">
          <Link to="/">
            <h1 className="text-2xl md:text-3xl font-serif tracking-widest text-[#D8AE60]">
              DO NOT DISTURB
            </h1>
          </Link>

          <p className="text-[10px] tracking-[0.3em] text-[#A9B8AA] mt-3">
            YOUR COMFORT, OUR PRIORITY
          </p>

          <div className="w-16 h-px bg-[#D8AE60] mx-auto mt-6" />
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif text-[#F5F0E6]">
            Forgot Password?
          </h2>

          <p className="text-[#A9B8AA] text-sm mt-4 leading-6">
            Enter your registered email address and we'll send you a link
            to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#E8DFC9] mb-2"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setMessage('')
              }}
              placeholder="Enter your registered email"
              className="w-full bg-[#07130F] border border-[#405447] rounded-lg px-4 py-3 text-[#F5F0E6] placeholder:text-[#718075] outline-none focus:border-[#D8AE60] transition"
            />
          </div>

          {message && (
            <div
              className={`text-sm text-center rounded-lg p-3 border ${
                success
                  ? 'text-[#C9DDBF] bg-[#17291E] border-[#405C43]'
                  : 'text-[#F0A6A0] bg-[#2A1917] border-[#68413B]'
              }`}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D8AE60] hover:bg-[#E7C47F] disabled:opacity-50 disabled:cursor-not-allowed text-[#07130F] py-3 rounded-lg font-semibold tracking-wide transition duration-300"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="text-center mt-8">
          <Link
            to="/login"
            className="text-sm text-[#D8AE60] hover:text-[#F0D49B] transition"
          >
            ← Back to Login
          </Link>
        </div>

        <p className="text-center text-xs text-[#718075] mt-8">
          © {new Date().getFullYear()} DO NOT DISTURB
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
