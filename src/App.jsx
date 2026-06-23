import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Rooms from './components/Rooms'
import Amenities from './components/Amenities'
import Gallery from './components/Gallery'
import HouseRules from './components/HouseRules'
import Booking from './components/Booking'
import Location from './components/Location'
import Footer from './components/Footer'
import BookingModal from './components/BookingModal'
import './App.css'

export default function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState('')

  const openBooking = (roomValue) => {
    setSelectedRoom(roomValue)
    setModalOpen(true)
  }

  return (
    <>
      <Navbar onBookNow={() => openBooking('')} />
      <main>
        <Hero onBookNow={() => openBooking('')} />
        <About />
        <Rooms onBook={openBooking} />
        <Amenities />
        <Gallery />
        <HouseRules />
        <Booking />
        <Location />
      </main>
      <Footer />
      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        selectedRoom={selectedRoom}
      />
    </>
  )
}
