
const services = [
  {
    icon: "🛎️",
    title: "24/7 Room Service",
    description: "Enjoy convenient assistance and room service whenever you need it.",
  },
  {
    icon: "📶",
    title: "Free Wi-Fi",
    description: "Stay connected with complimentary high-speed internet access.",
  },
  {
    icon: "🍽️",
    title: "Fine Dining",
    description: "Enjoy delicious meals and a memorable dining experience.",
  },
  {
    icon: "🏊",
    title: "Swimming Pool",
    description: "Relax and refresh yourself in our peaceful swimming pool.",
  },
]

function Services() {
  return (
    <section id="services" className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto">

        <div className="text-center mb-12">
          <p className="text-green-800 uppercase tracking-[3px] text-sm font-medium">
            Our Facilities
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold text-slate-800 mt-3">
            Services & Amenities
          </h2>

          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Everything you need for a comfortable and memorable stay.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <div
              key={service.title}
              className="bg-[#F8F8F5] rounded-xl p-8 text-center hover:shadow-lg transition duration-300"
            >
              <div className="text-4xl mb-5">
                {service.icon}
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                {service.title}
              </h3>

              <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default Services
