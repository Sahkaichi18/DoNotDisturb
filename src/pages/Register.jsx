
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState({})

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

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!/^\+?[0-9\s()-]{7,15}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must contain at least 8 characters'
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    setLoading(true)
    setMessage('')
    setIsSuccess(false)

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            phone: formData.phone.trim()
          }
        }
      })

      if (error) {
        setMessage(error.message)
        return
      }

      setIsSuccess(true)

      if (data.user && !data.session) {
        setMessage(
          'Account created! Please check your email to confirm your account.'
        )
      } else {
        setMessage(
          'Account created successfully! You can now log in.'
        )
      }

      setFormData({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
      })

    } catch (error) {
      console.error('Registration error:', error)
      setMessage('Something went wrong. Please try again.')
      setIsSuccess(false)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle =
    'w-full bg-[#0B1912] border border-[#304236] rounded-lg px-4 py-3 text-[#F5F0E6] placeholder:text-[#78877B] outline-none focus:border-[#D8AE60] transition disabled:opacity-50'

  const labelStyle =
    'block text-sm font-medium text-[#D9D8CD] mb-2'

  const errorStyle =
    'text-red-400 text-xs mt-2'

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#14291F] via-[#091810] to-[#050E0A] flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-lg bg-[#101E18] border border-[#304236] rounded-2xl shadow-2xl p-7 md:p-10">

        {/* Hotel Branding */}
        <div className="text-center mb-9">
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
            Create Account
          </h2>

          <p className="text-[#AEB8AE] text-sm mt-3">
            Join us and make every stay memorable.
          </p>
        </div>

        {/* Registration Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>

          {/* Full Name */}
          <div>
            <label htmlFor="register-name" className={labelStyle}>
              Full Name
            </label>

            <input
              id="register-name"
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={100}
              disabled={loading}
              className={inputStyle}
            />

            {errors.fullName && (
              <p className={errorStyle}>{errors.fullName}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="register-email" className={labelStyle}>
              Email Address
            </label>

            <input
              id="register-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              maxLength={254}
              disabled={loading}
              className={inputStyle}
            />

            {errors.email && (
              <p className={errorStyle}>{errors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="register-phone" className={labelStyle}>
              Phone Number
            </label>

            <input
              id="register-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              autoComplete="tel"
              disabled={loading}
              className={inputStyle}
            />

            {errors.phone && (
              <p className={errorStyle}>{errors.phone}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="register-password" className={labelStyle}>
              Password
            </label>

            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                disabled={loading}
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
              <p className={errorStyle}>{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="register-confirm-password" className={labelStyle}>
              Confirm Password
            </label>

            <div className="relative">
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                autoComplete="new-password"
                disabled={loading}
                className={`${inputStyle} pr-16`}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#D8AE60] hover:text-[#E8C77F]"
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className={errorStyle}>{errors.confirmPassword}</p>
            )}
          </div>

          {/* Success / Error Message */}
          {message && (
            <div
              role="status"
              aria-live="polite"
              className={`p-4 rounded-lg text-sm border ${
                isSuccess
                  ? 'bg-[#14291F] text-[#B8D9B9] border-[#426B4B]'
                  : 'bg-[#321B19] text-[#F2B6AE] border-[#79433D]'
              }`}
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
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-[#AEB8AE] mt-9">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[#D8AE60] font-semibold hover:text-[#E8C77F] transition"
          >
            Login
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

export default Register
