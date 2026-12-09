import { Link } from 'react-router-dom'
function Navbar() {
  return (
    <nav className="w-full bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

        {/* Logo */}
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-slate-800">
            DO NOT DISTURB
          </h1>
          <p className="text-xs tracking-widest text-slate-500">
            YOUR COMFORT, OUR PRIORITY
          </p>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
          <a href="/" className="hover:text-green-700">Home</a>
          <a href="#rooms" className="hover:text-green-700">Rooms</a>
          <a href="#services" className="hover:text-green-700">Services</a>
          <a href="#about" className="hover:text-green-700">About Us</a>
          <a href="#contact" className="hover:text-green-700">Contact</a>
      </div>

        {/* Login Button */}
       <Link
        to="/login"
        className="bg-green-800 text-white px-6 py-2.5 rounded-md text-sm hover:bg-green-900 transition"
      >
        Login
      </Link>

      </div>
    </nav>
  )
}

export default Navbar
