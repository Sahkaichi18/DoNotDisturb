
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import BookingSearch from './components/BookingSearch'
import FeaturedRooms from './components/FeaturedRooms'
import Services from './components/Services'
import About from './components/About'
import Footer from './components/Footer'

function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <BookingSearch />
      <FeaturedRooms />
      <Services />
      <About />
      <Footer />
    </div>
  )
}

export default App
