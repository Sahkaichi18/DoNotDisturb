
const rooms = [
  {
    id: 1,
    name: "Standard Room",
    description: "A comfortable and welcoming space for a relaxing stay.",
    price: "₹2,500",
    image: "/rooms/standard.jpg",
    features: ["Free Wi-Fi", "Air Conditioning", "Queen Bed"],
  },
  {
    id: 2,
    name: "Deluxe Room",
    description: "Enjoy extra space and enhanced comfort during your stay.",
    price: "₹4,000",
    image: "/rooms/deluxe.jpg",
    features: ["Free Wi-Fi", "King Bed", "City View"],
  },
  {
    id: 3,
    name: "Premium Suite",
    description: "Experience spacious accommodation with premium comfort.",
    price: "₹6,000",
    image: "/rooms/suite.jpg",
    features: ["Free Wi-Fi", "Living Area", "Premium Amenities"],
  },
]

function FeaturedRooms() {
  return (
    <section id="rooms" className="py-20 px-6 bg-[#F8F8F5]">
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="text-center mb-12">
          <p className="text-green-800 uppercase tracking-[3px] text-sm font-medium">
            Accommodation
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold text-slate-800 mt-3">
            Discover Our Rooms
          </h2>

          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Thoughtfully designed spaces that bring together comfort,
            elegance and exceptional hospitality.
          </p>
        </div>

        {/* Room Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition duration-300"
            >

              {/* Room Image */}
              <div className="h-60 overflow-hidden">
                <img
                  src={room.image}
                  alt={room.name}
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>

              {/* Room Details */}
              <div className="p-6">

                <h3 className="text-xl font-semibold text-slate-800">
                  {room.name}
                </h3>

                <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                  {room.description}
                </p>

                {/* Features */}
                <div className="flex flex-wrap gap-2 mt-5">
                  {room.features.map((feature) => (
                    <span
                      key={feature}
                      className="text-xs bg-green-50 text-green-800 px-3 py-2 rounded-md"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                {/* Price and Button */}
                <div className="flex items-center justify-between mt-7 pt-5 border-t border-gray-100">

                  <div>
                    <p className="text-xs text-gray-500">Starting from</p>
                    <p className="text-xl font-semibold text-green-800">
                      {room.price}
                      <span className="text-xs text-gray-500 font-normal">
                        {" "}/ night
                      </span>
                    </p>
                  </div>

                  <button className="border border-green-800 text-green-800 px-4 py-2 rounded-md text-sm hover:bg-green-800 hover:text-white transition">
                    View Details
                  </button>

                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  )
}

export default FeaturedRooms
