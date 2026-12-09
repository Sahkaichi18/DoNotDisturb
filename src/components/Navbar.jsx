
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function Navbar() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    // Check whether a user is already logged in
    async function getCurrentUser() {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
    }

    getCurrentUser()

    // Listen for login and logout changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    // Clean up the listener
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout failed:', error.message)
      return
    }

    navigate('/')
  }

  return (
    <nav className="w-full bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="block">
          <h1 className="text-2xl font-bold tracking-wide text-slate-800">
            DO NOT DISTURB
          </h1>
          <p className="text-xs tracking-widest text-slate-500">
            YOUR COMFORT, OUR PRIORITY
          </p>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
          <Link to="/" className="hover:text-green-700">
            Home
          </Link>

          <a href="/#rooms" className="hover:text-green-700">
            Rooms
          </a>

          <a href="/#services" className="hover:text-green-700">
            Services
          </a>

          <a href="/#about" className="hover:text-green-700">
            About Us
          </a>

          <a href="/#contact" className="hover:text-green-700">
            Contact
          </a>
        </div>

        {/* Authentication Buttons */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/account"
                className="border border-green-800 text-green-800 px-5 py-2.5 rounded-md text-sm hover:bg-green-50 transition"
              >
                My Account
              </Link>

              <button
                onClick={handleLogout}
                className="bg-green-800 text-white px-5 py-2.5 rounded-md text-sm hover:bg-green-900 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-green-800 text-white px-6 py-2.5 rounded-md text-sm hover:bg-green-900 transition"
            >
              Login
            </Link>
          )}
        </div>

      </div>
    </nav>
  )
}

export default Navbar
