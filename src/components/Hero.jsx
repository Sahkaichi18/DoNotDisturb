
import heroImage from '../assets/hero.png'

function Hero() {
  const handleExploreRooms = () => {
    document.getElementById('rooms')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  return (
    <section className="relative min-h-[560px] md:min-h-[650px] flex items-center overflow-hidden bg-[#07130F]">

      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${heroImage})`
        }}
      />

      {/* Dark Luxury Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#07130F] via-[#07130F]/85 to-black/20" />

      {/* Additional Bottom Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07130F]/70 via-transparent to-black/10" />

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 py-24">

        <div className="max-w-2xl">

          {/* Small Heading */}
          <div className="flex items-center gap-4 mb-7">
            <p className="uppercase tracking-[5px] text-xs md:text-sm text-[#D8AE60] font-medium">
              A Boutique Hotel in Mumbai
            </p>

            <div className="w-12 h-px bg-[#D8AE60]" />
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium leading-[1.05] text-[#F5F0E7]">
            Experience a
            <br />
            Stay Beyond
            <br />
            <span className="text-[#D8AE60]">
              Ordinary.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 text-base md:text-lg text-gray-300 max-w-lg leading-relaxed">
            Luxury rooms, modern amenities and warm
            hospitality in the heart of Mumbai.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mt-9">

            <button
              onClick={handleExploreRooms}
              className="bg-gradient-to-r from-[#C99A45] to-[#E6BD70] hover:from-[#D8AA55] hover:to-[#F0CC83] text-[#10180F] px-8 py-3.5 rounded-lg font-semibold transition duration-300 shadow-lg shadow-black/20"
            >
              Book Your Stay
              <span className="ml-3">→</span>
            </button>

            <button
              onClick={handleExploreRooms}
              className="border border-[#C99A45] text-[#F5F0E7] hover:bg-[#C99A45]/10 px-8 py-3.5 rounded-lg font-medium transition duration-300"
            >
              Explore Rooms
            </button>

          </div>

        </div>
      </div>

      {/* Decorative Gold Accent */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#C99A45]/60 to-transparent" />

    </section>
  )
}

export default Hero
