
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { testSupabaseConnection, supabase } from './supabaseClient'

import AdminPanel from './components/AdminPanel.jsx'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import FeaturedRooms from './components/FeaturedRooms'
import Services from './components/Services'
import About from './components/About'
import Footer from './components/Footer'

import Login from './pages/Login'
import Register from './pages/Register'
import Account from './pages/Account'
import RoomDetails from './pages/RoomDetails'
import Booking from './pages/Booking'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import AboutUs from './pages/AboutUs'
import RoomsPage from './pages/RoomsPage'
import ServicesPage from './pages/ServicesPage'
import ContactPage from './pages/ContactPage'

function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <FeaturedRooms />
      <Services />
      <About />
      <Footer />
    </div>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }, [pathname])

  return null
}

function App() {
  console.log('Supabase connection:', supabase)

  useEffect(() => {
    testSupabaseConnection()
  }, [])

  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        {/* Admin Panel */}
        <Route path="/admin/*" element={<AdminPanel />} />

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<Account />} />

        {/* Rooms */}
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/rooms/:id" element={<RoomDetails />} />

        {/* Booking */}
        <Route path="/book/:id" element={<Booking />} />

        {/* Password Reset */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* About Us */}
        <Route path="/about" element={<AboutUs />} />

        {/* Services */}
        <Route path="/services" element={<ServicesPage />} />

        {/* Contact */}
        <Route path="/contact" element={<ContactPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
