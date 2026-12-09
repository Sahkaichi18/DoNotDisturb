
import { useState } from 'react'

function Login() {
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [errors, setErrors] = useState({})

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
  }

  function handleSubmit(e) {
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

    if (Object.keys(newErrors).length === 0) {
      alert('Login details are valid! Authentication will be connected soon.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F8F5] flex items-center justify-center px-6 py-12">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 md:p-10">

        {/* Hotel Logo */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-wide text-slate-800">
            DO NOT DISTURB
          </h1>

          <p className="text-xs tracking-widest text-gray-500 mt-2">
            YOUR COMFORT, OUR PRIORITY
          </p>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-semibold text-slate-800">
            Welcome Back
          </h2>

          <p className="text-gray-500 text-sm mt-2">
            Sign in to continue your journey with us.
          </p>
        </div>

        {/* Login Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>

          {/* Email Address */}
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

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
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
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className="text-red-600 text-xs mt-2">
                {errors.password}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <a href="#" className="text-sm text-green-800 hover:underline">
              Forgot Password?
            </a>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full bg-green-800 hover:bg-green-900 text-white py-3 rounded-lg font-medium transition"
          >
            Login
          </button>

        </form>

        {/* Register Link */}
        <p className="text-center text-sm text-gray-600 mt-8">
          Don't have an account?{" "}
          <a href="/register" className="text-green-800 font-semibold hover:underline">
            Create Account
          </a>
        </p>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <a href="/" className="text-sm text-gray-500 hover:text-green-800">
            ← Back to Home
          </a>
        </div>

      </div>
    </div>
  )
}

export default Login
