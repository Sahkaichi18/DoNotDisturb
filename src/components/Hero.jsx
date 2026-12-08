
function Hero() {
  return (
    <section className="relative min-h-150 flex items-center">

      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/src/assets/hero.png')"
        }}
      ></div>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 text-white">

        <p className="uppercase tracking-[4px] text-sm mb-5">
          Welcome to Do Not Disturb
        </p>

        <h1 className="text-4xl md:text-6xl font-semibold leading-tight max-w-2xl">
          Experience Comfort.
          <br />
          Discover Luxury.
        </h1>

        <p className="mt-6 text-lg text-gray-200 max-w-xl">
          A perfect stay begins with exceptional hospitality.
          Relax, unwind and make every moment memorable.
        </p>

        <button className="mt-8 bg-green-800 hover:bg-green-900 transition px-8 py-3 rounded-md font-medium">
          Explore Our Rooms
        </button>

      </div>
    </section>
  )
}

export default Hero
