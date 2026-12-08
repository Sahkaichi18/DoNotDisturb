
function BookingSearch() {
  return (
    <section className="relative z-20 max-w-6xl mx-auto px-6 -mt-12">

      <div className="bg-white rounded-xl shadow-xl p-6 md:p-8">

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-slate-800">
            Find Your Perfect Stay
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Select your dates and preferences to explore our rooms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">

          {/* Check-in */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Check-in
            </label>
            <input
              type="date"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-green-700"
            />
          </div>

          {/* Check-out */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Check-out
            </label>
            <input
              type="date"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-green-700"
            />
          </div>

          {/* Guests */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guests
            </label>
            <select className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-green-700">
              <option>1 Guest</option>
              <option>2 Guests</option>
              <option>3 Guests</option>
              <option>4 Guests</option>
            </select>
          </div>

          {/* Rooms */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rooms
            </label>
            <select className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-green-700">
              <option>1 Room</option>
              <option>2 Rooms</option>
              <option>3 Rooms</option>
              <option>4 Rooms</option>
            </select>
          </div>

          {/* Search */}
          <div className="flex items-end">
            <button
              type="button"
              className="w-full bg-green-800 hover:bg-green-900 text-white rounded-lg p-3 font-medium transition"
            >
              Search Rooms
            </button>
          </div>

        </div>
      </div>
    </section>
  )
}

export default BookingSearch
