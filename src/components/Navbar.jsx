
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import logo from '../assets/logo.png'

function Navbar() {
  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    async function getCurrentUser() {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
    }

    getCurrentUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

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

    setMenuOpen(false)
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/rooms', label: 'Rooms' },
    { to: '/services', label: 'Services' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' }
  ]

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <nav className="w-full bg-[#07130F] border-b border-[#C99A45]/30 relative z-50">

      <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-8">

        {/* Large Door Hanger Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="block shrink-0"
          aria-label="DO NOT DISTURB - Home"
        >
          <img
            src={logo}
            alt="DO NOT DISTURB Hotel Door Hanger Logo"
            className="h-36 md:h-40 w-auto object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-gray-300">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="hover:text-[#D8AE60] transition duration-300"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">

          {user ? (
            <>
              <Link
                to="/account"
                className="border border-[#C99A45] text-[#D8AE60] px-4 py-2.5 rounded-lg text-sm hover:bg-[#C99A45]/10 transition"
              >
                My Account
              </Link>

              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-red-400 px-2 py-2 text-sm transition"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="border border-[#C99A45] text-[#D8AE60] px-4 py-2.5 rounded-lg text-sm hover:bg-[#C99A45]/10 transition"
            >
              Login
            </Link>
          )}

          <Link
            to="/rooms"
            className="bg-gradient-to-r from-[#C99A45] to-[#E6BD70] text-[#10180F] px-5 py-2.5 rounded-lg text-sm font-semibold hover:brightness-110 transition"
          >
            Book Now →
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="lg:hidden text-[#D8AE60] text-2xl p-2"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="lg:hidden bg-[#101E18] border-t border-[#C99A45]/20 px-6 py-6">

          <div className="flex flex-col gap-5 text-gray-300 text-sm">

            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                className="hover:text-[#D8AE60] transition"
              >
                {link.label}
              </Link>
            ))}

            <div className="border-t border-white/10 pt-5 flex flex-col gap-4">

              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={closeMenu}
                    className="text-[#D8AE60]"
                  >
                    My Account
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-red-400 text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-[#D8AE60]"
                >
                  Login
                </Link>
              )}

              <Link
                to="/rooms"
                onClick={closeMenu}
                className="bg-gradient-to-r from-[#C99A45] to-[#E6BD70] text-[#10180F] text-center py-3 rounded-lg font-semibold"
              >
                Book Now →
              </Link>

            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
