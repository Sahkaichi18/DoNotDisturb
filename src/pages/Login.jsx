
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

    setFormData({
      ...formData,
      [name]: value
    })

    setErrors({
      ...errors,
      [name]: ''
    })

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

    const { data, error } = await supabase.auth.signInWithPassword({
      email: formData.email.trim(),
      password: formData.password
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    console.log('Logged in user:', data.user)

    // Return customer to homepage after successful login
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[#F8F8F5] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 md:p-10">

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-wide text-slate-800">
            DO NOT DISTURB
          </h1>

          <p className="text-xs tracking-widest text-gray-500 mt-2">
            YOUR COMFORT, OUR PRIORITY
          </p>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-semibold text-slate-800">
            Welcome Back
          </h2>

          <p className="text-gray-500 text-sm mt-2">
            Sign in to continue your journey with us.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-green-800"
            />

            {errors.email && (
              <p className="text-red-600 text-xs mt-2">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 pr-16 outline-none focus:border-green-800"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-green-800 hover:text-green-900"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {errors.password && (
              <p className="text-red-600 text-xs mt-2">
                {errors.password}
              </p>
            )}
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => setMessage('Password reset will be connected soon.')}
              className="text-sm text-green-800 hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          {message && (
            <p className="text-sm text-center text-red-600">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-800 hover:bg-green-900 disabled:opacity-60 text-white py-3 rounded-lg font-medium transition"
          >
            {loading ? 'Signing In...' : 'Login'}
          </button>

        </form>

        <p className="text-center text-sm text-gray-600 mt-8">
          Don't have an account?{' '}
          <Link to="/register" className="text-green-800 font-semibold hover:underline">
            Create Account
          </Link>
        </p>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-gray-500 hover:text-green-800">
            ← Back to Home
          </Link>
        </div>

      </div>
    </div>
  )
}

export default Login
