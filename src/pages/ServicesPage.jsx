
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const services = [
  {
    title: '24/7 Room Service',
    description: 'Enjoy convenient assistance and room service whenever you need it. Our team is dedicated to making your stay comfortable.',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=900'
  },
  {
    title: 'Free Wi-Fi',
    description: 'Stay connected throughout your stay with complimentary internet access for work, entertainment and communication.',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900'
  },
  {
    title: 'Fine Dining',
    description: 'Enjoy delicious meals and a memorable dining experience in a welcoming atmosphere.',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900'
  },
  {
    title: 'Swimming Pool',
    description: 'Relax and refresh yourself in a peaceful swimming pool designed for your comfort and enjoyment.',
    image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=900'
  }
]

function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#07130F] text-[#F5F0E6]">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-b from-[#14291F] to-[#07130F] py-24 md:py-32 px-6 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <p className="uppercase tracking-[5px] text-sm text-[#D8AE60]">
            Experience More
          </p>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold mt-6">
            Our <span className="text-[#D8AE60]">Services</span>
          </h1>

          <div className="w-20 h-[2px] bg-[#D8AE60] mx-auto mt-8" />

          <p className="text-[#C5C9C1] max-w-2xl mx-auto mt-7 leading-relaxed text-base md:text-lg">
            Thoughtful amenities and attentive hospitality
            to make every moment of your stay memorable.
          </p>
        </div>
      </section>

      {/* Services */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-24">
        <div className="text-center mb-16">
          <p className="text-[#D8AE60] uppercase tracking-[4px] text-sm font-medium">
            Comfort & Convenience
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5">
            Everything You Need
          </h2>

          <p className="text-[#AEB8AE] max-w-xl mx-auto mt-5 leading-relaxed">
            Discover the facilities and services designed
            to make your experience special.
          </p>

          <div className="w-16 h-[2px] bg-[#D8AE60] mx-auto mt-7" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {services.map((service, index) => (
            <div
              key={service.title}
              className="bg-[#101E18] border border-[#26392E] rounded-xl overflow-hidden hover:border-[#D8AE60]/70 transition duration-300 group"
            >
              <div className="h-64 md:h-80 overflow-hidden relative">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />

                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition duration-300" />
              </div>

              <div className="p-7 md:p-8">
                <p className="text-[#D8AE60] text-xs tracking-[3px] font-medium">
                  SERVICE 0{index + 1}
                </p>

                <h3 className="text-2xl font-semibold text-[#F5F0E6] mt-3">
                  {service.title}
                </h3>

                <div className="w-10 h-[2px] bg-[#D8AE60] mt-4" />

                <p className="text-[#AEB8AE] mt-5 leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Closing Section */}
      <section className="bg-[#101E18] border-y border-[#293B30] py-20 px-6 text-center">
        <p className="uppercase tracking-[4px] text-xs text-[#D8AE60]">
          DO NOT DISTURB
        </p>

        <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5">
          Your Comfort Is Our Priority
        </h2>

        <p className="text-[#AEB8AE] mt-5 max-w-xl mx-auto leading-relaxed">
          Enjoy a stay filled with comfort, convenience and care.
          We look forward to welcoming you.
        </p>
      </section>

      <Footer />
    </div>
  )
}

export default ServicesPage
