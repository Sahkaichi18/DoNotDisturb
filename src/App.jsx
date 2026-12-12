import AdminPanel from './AdminPanel.jsx';
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { testSupabaseConnection } from './supabaseClient'
import { supabase } from './supabaseClient'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import BookingSearch from './components/BookingSearch'
import FeaturedRooms from './components/FeaturedRooms'
import Services from './components/Services'
import About from './components/About'
import Footer from './components/Footer'

import Login from './pages/Login'
import Register from './pages/Register'
import Account from './pages/Account'
import RoomDetails from './pages/RoomDetails'
import Booking from './pages/Booking'

function Home() {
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

function App() {
  console.log('Supabase connection:', supabase)
  useEffect(() => {
  testSupabaseConnection()
}, [])
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminPanel />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<Account />} />
        <Route path="/rooms/:id" element={<RoomDetails />} />
        <Route path="/book/:id" element={<Booking />} />
      </Routes>
    </BrowserRouter>
  )
}
export default App
