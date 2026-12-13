
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [validSession, setValidSession] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true

    async function checkSession() {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (!mounted) return

        setValidSession(!error && !!data.session)
      } catch {
        if (mounted) {
          setValidSession(false)
        }
      } finally {
        if (mounted) {
          setCheckingSession(false)
        }
      }
    }

    checkSession()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return

        if (event === 'PASSWORD_RECOVERY' && session) {
          setValidSession(true)
          setCheckingSession(false)
        }
      }
    )

    return () => {
      mounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password
      })

      if (error) {
        setMessage(error.message)
        return
      }

      setSuccess(true)
      setMessage('Your password has been updated successfully.')

      await supabase.auth.signOut()

      setTimeout(() => {
        navigate('/login')
      }, 2500)
    } catch {
      setMessage('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07130F]">
        <p className="text-[#D8AE60] text-sm tracking-wide">
          Verifying reset link...
        </p>
      </div>
    )
  }

  if (!validSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07130F] px-6 py-12">
        <div className="w-full max-w-md bg-[#101E18] border border-[#293B30] rounded-2xl shadow-2xl p-8 text-center">

          <h1 className="text-2xl font-serif text-[#D8AE60]">
            Reset Link Invalid
          </h1>

          <p className="text-[#A9B8AA] mt-4 text-sm leading-6">
            This password reset link may have expired or already been used.
            Please request a new one.
          </p>

          <Link
            to="/forgot-password"
            className="inline-block mt-7 bg-[#D8AE60] text-[#07130F] px-6 py-3 rounded-lg font-semibold hover:bg-[#E7C47F] transition"
          >
            Request New Link
          </Link>

          <div className="mt-6">
            <Link
              to="/login"
              className="text-sm text-[#D8AE60] hover:text-[#F0D49B]"
            >
              Back to Login
            </Link>
          </div>

        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#07130F] flex items-center justify-center px-6 py-12">

      <div className="w-full max-w-md bg-[#101E18] border border-[#293B30] rounded-2xl shadow-2xl p-8 md:p-10">

        {/* Hotel Branding */}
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

        {/* Page Heading */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif text-[#F5F0E6]">
            Create New Password
          </h2>

          <p className="text-[#A9B8AA] text-sm mt-4">
            Choose a new password for your account.
          </p>
        </div>

        {/* Password Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label
              htmlFor="new-password"
              className="block text-sm font-medium text-[#E8DFC9] mb-2"
            >
              New Password
            </label>

            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              className="w-full bg-[#07130F] border border-[#405447] rounded-lg px-4 py-3 text-[#F5F0E6] placeholder:text-[#718075] outline-none focus:border-[#D8AE60] transition"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium text-[#E8DFC9] mb-2"
            >
              Confirm New Password
            </label>

            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              className="w-full bg-[#07130F] border border-[#405447] rounded-lg px-4 py-3 text-[#F5F0E6] placeholder:text-[#718075] outline-none focus:border-[#D8AE60] transition"
            />
          </div>

          {/* Status Message */}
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

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || success}
            className="w-full bg-[#D8AE60] hover:bg-[#E7C47F] disabled:opacity-50 disabled:cursor-not-allowed text-[#07130F] py-3 rounded-lg font-semibold tracking-wide transition duration-300"
          >
            {loading ? 'Updating Password...' : 'Update Password'}
          </button>

        </form>

        <p className="text-center text-xs text-[#718075] mt-8">
          © {new Date().getFullYear()} DO NOT DISTURB
        </p>

      </div>
    </div>
  )
}

export default ResetPassword
