import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { GymProvider } from './context/GymContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import About from './pages/About'
import Memberships from './pages/Memberships'
import Trainers from './pages/Trainers'
import Equipment from './pages/Equipment'
import Classes from './pages/Classes'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <GymProvider>
      <BrowserRouter>
        <Navbar />
        <div className="pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/memberships" element={<Memberships />} />
            <Route path="/trainers" element={<Trainers />} />
            <Route path="/equipment" element={<Equipment />} />
            <Route path="/classes" element={<Classes />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </BrowserRouter>
    </GymProvider>
  )
}
