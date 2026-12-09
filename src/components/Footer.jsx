
function Footer() {
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Hotel Information */}
          <div>
            <h2 className="text-2xl font-bold tracking-wide">
              DO NOT DISTURB
            </h2>

            <p className="text-gray-400 text-xs tracking-widest mt-2">
              YOUR COMFORT, OUR PRIORITY
            </p>

            <p className="text-gray-400 text-sm mt-5 leading-relaxed">
              Experience comfort, convenience and warm hospitality.
              Your perfect stay begins with us.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-5">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white">Home</a></li>
              <li><a href="#rooms" className="hover:text-white">Rooms</a></li>
              <li><a href="#services" className="hover:text-white">Services</a></li>
              <li><a href="#about" className="hover:text-white">About Us</a></li>
            </ul>
          </div>

          {/* Contact Information */}
          <div id="contact">
            <h3 className="text-lg font-semibold mb-5">
              Contact Us
            </h3>

            <div className="space-y-3 text-sm text-gray-400">
              <p>📍24 Coastal View Road, Worli, Mumbai, Maharashtra, India</p>
              <p>📞 +91 7208775767</p>
              <p>✉️ contact@donotdisturb.com</p>
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-lg font-semibold mb-5">
              Follow Us
            </h3>

            <div className="flex gap-4 text-sm text-gray-400">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Instagram
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Facebook
              </a>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-12 pt-6 text-center">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} DO NOT DISTURB. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  )
}

export default Footer
