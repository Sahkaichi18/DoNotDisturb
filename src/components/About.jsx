
import { useNavigate } from 'react-router-dom'

function About() {
  const navigate = useNavigate()

  return (
    <section id="about" className="py-20 px-6 bg-[#F8F8F5]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

        {/* Hotel Image */}
        <div className="h-105 rounded-2xl overflow-hidden">
          <img
            src="/about-hotel.jpg"
            alt="Elegant hotel interior"
            className="w-full h-full object-cover"
          />
        </div>

        {/* About Content */}
        <div>
          <p className="text-green-800 uppercase tracking-[3px] text-sm font-medium">
            About Our Hotel
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold text-slate-800 mt-4 leading-tight">
            A Place Where Comfort Meets Elegance
          </h2>

          <p className="text-gray-600 mt-6 leading-relaxed">
            Welcome to DO NOT DISTURB, where every stay is designed
            around comfort, convenience and exceptional hospitality.
            We believe that a great hotel experience is about more
            than just a room — it is about feeling at home.
          </p>

          <p className="text-gray-600 mt-4 leading-relaxed">
            From thoughtfully designed rooms to attentive service,
            we aim to make every moment of your stay relaxing and memorable.
          </p>

          {/* Highlights */}
          <div className="grid grid-cols-2 gap-6 mt-8">
            <div>
              <h3 className="text-2xl font-semibold text-green-800">
                Comfort
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Designed for relaxation
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-semibold text-green-800">
                Care
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Hospitality with warmth
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/about')}
            className="mt-8 bg-green-800 hover:bg-green-900 text-white px-7 py-3 rounded-md transition"
          >
            Discover More
          </button>
        </div>

      </div>
    </section>
  )
}

export default About
