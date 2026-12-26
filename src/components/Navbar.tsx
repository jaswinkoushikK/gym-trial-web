import { Link, useLocation } from 'react-router-dom'
import { Dumbbell } from 'lucide-react'

export default function Navbar() {
  const loc = useLocation()
  const links = ['/', '/about', '/memberships', '/trainers', '/equipment', '/classes', '/contact']
  const labels = ['Home', 'About', 'Memberships', 'Trainers', 'Equipment', 'Classes', 'Contact']
  return (
    <nav className="fixed top-0 w-full z-50 bg-black/80 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Dumbbell className="text-yellow-500" />
          <span className="font-bold tracking-widest text-white">IRONVAULT</span>
        </Link>
        <div className="hidden md:flex gap-6">
          {links.map((l, i) => (
            <Link key={l} to={l} className={`text-sm ${loc.pathname === l ? 'text-yellow-500' : 'text-gray-300 hover:text-white'}`}>{labels[i]}</Link>
          ))}
        </div>
        <div className="flex gap-3">
          <Link to="/login" className="text-sm px-4 py-2 border border-white/20 rounded hover:border-yellow-500">Login</Link>
          <Link to="/signup" className="text-sm px-4 py-2 bg-yellow-500 text-black rounded font-semibold">Sign Up</Link>
        </div>
      </div>
    </nav>
  )
}
