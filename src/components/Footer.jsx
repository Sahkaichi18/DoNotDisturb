
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="bg-[#050E0A] text-[#F5F0E6] pt-16 pb-8 px-6 border-t border-[#293B30]">
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Hotel Information */}
          <div>
            <Link to="/" className="inline-block">
              <h2 className="text-2xl font-bold tracking-wide text-[#D8AE60]">
                DO NOT DISTURB
              </h2>
            </Link>

            <p className="text-[#A88A54] text-xs tracking-[3px] mt-3">
              YOUR COMFORT, OUR PRIORITY
            </p>

            <p className="text-[#AEB8AE] text-sm mt-5 leading-relaxed max-w-xs">
              Experience comfort, convenience and warm hospitality.
              Your perfect stay begins with us.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-[#D8AE60]">
              Quick Links
            </h3>

            <ul className="space-y-4 text-sm text-[#AEB8AE]">
              <li>
                <Link to="/" className="hover:text-[#D8AE60] transition duration-300">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/rooms" className="hover:text-[#D8AE60] transition duration-300">
                  Rooms
                </Link>
              </li>

              <li>
                <Link to="/services" className="hover:text-[#D8AE60] transition duration-300">
                  Services
                </Link>
              </li>

              <li>
                <Link to="/about" className="hover:text-[#D8AE60] transition duration-300">
                  About Us
                </Link>
              </li>

              <li>
                <Link to="/contact" className="hover:text-[#D8AE60] transition duration-300">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-[#D8AE60]">
              Contact Us
            </h3>

            <div className="space-y-4 text-sm text-[#AEB8AE]">
              <p className="leading-relaxed">
                <span className="text-[#D8AE60]">📍</span>{' '}
                24 Coastal View Road, Worli, Mumbai, Maharashtra, India
              </p>

              <p>
                <a
                  href="tel:+917208775767"
                  className="hover:text-[#D8AE60] transition duration-300"
                >
                  <span className="text-[#D8AE60]">📞</span>{' '}
                  +91 7208775767
                </a>
              </p>

              <p>
                <a
                  href="mailto:contact@donotdisturb.com"
                  className="hover:text-[#D8AE60] transition duration-300 break-all"
                >
                  <span className="text-[#D8AE60]">✉</span>{' '}
                  contact@donotdisturb.com
                </a>
              </p>
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-[#D8AE60]">
              Follow Us
            </h3>

            <div className="flex flex-col items-start gap-4 text-sm text-[#AEB8AE]">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D8AE60] transition duration-300"
              >
                Instagram ↗
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D8AE60] transition duration-300"
              >
                Facebook ↗
              </a>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-[#293B30] mt-14 pt-7 text-center">
          <p className="text-[#89968B] text-sm">
            © {new Date().getFullYear()} DO NOT DISTURB. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  )
}

export default Footer
