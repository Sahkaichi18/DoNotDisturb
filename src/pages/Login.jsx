
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [errors, setErrors] = useState({})

  const navigate = useNavigate()

  function handleChange(e) {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    setErrors(prev => ({
      ...prev,
      [name]: ''
    }))

    setMessage('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const newErrors = {}

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email.trim(),
        password: formData.password
      })

      if (error) {
        setMessage(error.message)
        return
      }

      console.log('Logged in user:', data.user)
      navigate('/')
    } catch (error) {
      console.error('Login error:', error)
      setMessage('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle =
    'w-full bg-[#0B1912] border border-[#304236] rounded-lg px-4 py-3 text-[#F5F0E6] placeholder:text-[#78877B] outline-none focus:border-[#D8AE60] transition'

  const labelStyle =
    'block text-sm font-medium text-[#D9D8CD] mb-2'

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#14291F] via-[#091810] to-[#050E0A] flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-md bg-[#101E18] border border-[#304236] rounded-2xl shadow-2xl p-8 md:p-10">

        {/* Hotel Branding */}
        <div className="text-center mb-10">
          <Link to="/">
            <h1 className="text-2xl font-bold tracking-wide text-[#D8AE60]">
              DO NOT DISTURB
            </h1>
          </Link>

          <p className="text-xs tracking-[3px] text-[#A88A54] mt-3">
            YOUR COMFORT, OUR PRIORITY
          </p>

          <div className="w-16 h-[2px] bg-[#D8AE60] mx-auto mt-6" />
        </div>

        {/* Heading */}
        <div className="text-center mb-9">
          <h2 className="text-3xl font-semibold text-[#F5F0E6]">
            Welcome Back
          </h2>

          <p className="text-[#AEB8AE] text-sm mt-3">
            Sign in to continue your journey with us.
          </p>
        </div>

        {/* Login Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>

          {/* Email */}
          <div>
            <label htmlFor="login-email" className={labelStyle}>
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              className={inputStyle}
            />

            {errors.email && (
              <p className="text-red-400 text-xs mt-2">
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="login-password" className={labelStyle}>
              Password
            </label>

            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                className={`${inputStyle} pr-16`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#D8AE60] hover:text-[#E8C77F]"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {errors.password && (
              <p className="text-red-400 text-xs mt-2">
                {errors.password}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm text-[#D8AE60] hover:text-[#E8C77F] transition"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Error Message */}
          {message && (
            <div
              role="alert"
              className="bg-[#321B19] border border-[#79433D] text-[#F2B6AE] p-3 rounded-lg text-sm text-center"
            >
              {message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D8AE60] hover:bg-[#E8C77F] disabled:opacity-50 disabled:cursor-not-allowed text-[#07130F] py-3.5 rounded-lg font-semibold transition duration-300"
          >
            {loading ? 'Signing In...' : 'Login'}
          </button>

        </form>

        {/* Registration Link */}
        <p className="text-center text-sm text-[#AEB8AE] mt-9">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="text-[#D8AE60] font-semibold hover:text-[#E8C77F] transition"
          >
            Create Account
          </Link>
        </p>

        {/* Home Link */}
        <div className="text-center mt-7">
          <Link
            to="/"
            className="text-sm text-[#89968B] hover:text-[#D8AE60] transition"
          >
            ← Back to Home
          </Link>
        </div>

      </div>
    </div>
  )
}

export default Login
