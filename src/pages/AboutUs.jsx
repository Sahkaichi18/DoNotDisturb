
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function AboutUs() {
  return (
    <div className="min-h-screen bg-[#07130F] text-[#F5F0E6]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#14291F] to-[#07130F] py-24 md:py-32 px-6 text-center">
        <p className="uppercase tracking-[5px] text-sm text-[#D8AE60]">
          Discover Our Story
        </p>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold mt-6">
          About <span className="text-[#D8AE60]">DO NOT DISTURB</span>
        </h1>

        <div className="w-20 h-[2px] bg-[#D8AE60] mx-auto mt-8" />

        <p className="text-[#C5C9C1] max-w-2xl mx-auto mt-7 leading-relaxed text-base md:text-lg">
          More than just a place to stay, we are a place where
          comfort, elegance and thoughtful hospitality come together.
        </p>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-center">

          <div className="h-80 md:h-[480px] rounded-xl overflow-hidden border border-[#293B30]">
            <img
              src="/about-hotel.jpg"
              alt="Elegant hotel room"
              className="w-full h-full object-cover hover:scale-105 transition duration-700"
            />
          </div>

          <div>
            <p className="text-[#D8AE60] uppercase tracking-[4px] text-sm font-medium">
              Our Story
            </p>

            <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5 leading-tight">
              A Stay That Feels Like Home
            </h2>

            <div className="w-16 h-[2px] bg-[#D8AE60] mt-6" />

            <p className="text-[#AEB8AE] mt-7 leading-relaxed">
              Welcome to DO NOT DISTURB, where we believe that
              every journey deserves a comfortable and memorable stay.
              Our hotel is designed around the idea that true luxury
              is not just about beautiful spaces, but also about
              feeling relaxed, welcomed and cared for.
            </p>

            <p className="text-[#AEB8AE] mt-5 leading-relaxed">
              From thoughtfully designed rooms to warm hospitality,
              we aim to make every guest's experience special.
              Whether you are travelling for business or leisure,
              your comfort remains our priority.
            </p>
          </div>

        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-[#0D1B14] border-y border-[#293B30] py-20 md:py-24 px-5 md:px-8">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-14">
            <p className="text-[#D8AE60] uppercase tracking-[4px] text-sm font-medium">
              What Drives Us
            </p>

            <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5">
              Our Mission & Vision
            </h2>

            <div className="w-16 h-[2px] bg-[#D8AE60] mx-auto mt-6" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            <div className="bg-[#14251B] border border-[#314535] p-9 md:p-10 rounded-xl hover:border-[#D8AE60]/70 transition duration-300">
              <div className="text-4xl text-[#D8AE60] mb-6">✦</div>

              <h3 className="text-2xl font-semibold text-[#D8AE60]">
                Our Mission
              </h3>

              <p className="text-[#B7C0B6] mt-5 leading-relaxed">
                To provide guests with a welcoming, comfortable
                and relaxing environment through quality
                accommodation and thoughtful hospitality.
              </p>
            </div>

            <div className="bg-[#14251B] border border-[#314535] p-9 md:p-10 rounded-xl hover:border-[#D8AE60]/70 transition duration-300">
              <div className="text-4xl text-[#D8AE60] mb-6">✧</div>

              <h3 className="text-2xl font-semibold text-[#D8AE60]">
                Our Vision
              </h3>

              <p className="text-[#B7C0B6] mt-5 leading-relaxed">
                To create memorable hotel experiences where
                every guest feels valued, every stay feels special
                and comfort is always at the heart of hospitality.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-24">

        <div className="text-center mb-14">
          <p className="text-[#D8AE60] uppercase tracking-[4px] text-sm font-medium">
            The Difference
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5">
            What Makes Us Special
          </h2>

          <div className="w-16 h-[2px] bg-[#D8AE60] mx-auto mt-6" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">

          <div className="bg-[#101E18] border border-[#293B30] p-8 rounded-xl text-center hover:border-[#D8AE60]/70 transition duration-300">
            <div className="text-4xl text-[#D8AE60] mb-5">⌂</div>

            <h3 className="text-xl font-semibold text-[#D8AE60]">
              Comfort
            </h3>

            <p className="text-[#AEB8AE] mt-4 leading-relaxed">
              Relax in thoughtfully designed spaces created
              to make every stay comfortable.
            </p>
          </div>

          <div className="bg-[#101E18] border border-[#293B30] p-8 rounded-xl text-center hover:border-[#D8AE60]/70 transition duration-300">
            <div className="text-4xl text-[#D8AE60] mb-5">♡</div>

            <h3 className="text-xl font-semibold text-[#D8AE60]">
              Hospitality
            </h3>

            <p className="text-[#AEB8AE] mt-4 leading-relaxed">
              Experience warm and attentive service
              throughout your stay.
            </p>
          </div>

          <div className="bg-[#101E18] border border-[#293B30] p-8 rounded-xl text-center hover:border-[#D8AE60]/70 transition duration-300">
            <div className="text-4xl text-[#D8AE60] mb-5">✧</div>

            <h3 className="text-xl font-semibold text-[#D8AE60]">
              Elegance
            </h3>

            <p className="text-[#AEB8AE] mt-4 leading-relaxed">
              Enjoy an inviting atmosphere with attention
              to comfort and detail.
            </p>
          </div>

        </div>
      </section>

      {/* Call to Action */}
      <section className="relative bg-gradient-to-b from-[#14291F] to-[#07130F] py-20 md:py-24 px-6 text-center border-t border-[#293B30]">
        <p className="uppercase tracking-[4px] text-xs text-[#D8AE60]">
          Experience the Difference
        </p>

        <h2 className="text-3xl md:text-4xl font-semibold mt-5 text-[#F5F0E6]">
          Your Perfect Stay Awaits
        </h2>

        <p className="text-[#B7C0B6] mt-5 max-w-xl mx-auto leading-relaxed">
          Discover our rooms and find the perfect space
          for your next stay.
        </p>

        <Link
          to="/#rooms"
          className="inline-block mt-8 bg-[#D8AE60] hover:bg-[#E8C77F] text-[#07130F] px-8 py-3 rounded-md font-semibold transition duration-300"
        >
          Explore Our Rooms
        </Link>
      </section>

      <Footer />
    </div>
  )
}

export default AboutUs
