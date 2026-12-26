import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const nav = useNavigate()
  useEffect(() => { setUser(JSON.parse(localStorage.getItem('user') || 'null')) }, [])
  if (!user) { nav('/login'); return null }
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6">
      <aside className="w-56 bg-white/5 rounded-xl p-4 border border-white/10 h-fit">
        {['Overview', 'Profile', 'Membership', 'Sessions', 'Attendance', 'Payments', 'Notifications'].map(x => (
          <div key={x} className="py-2 px-3 rounded hover:bg-white/10 cursor-pointer text-sm">{x}</div>
        ))}
        <button onClick={() => { localStorage.removeItem('user'); nav('/') }} className="mt-4 w-full py-2 bg-red-500/20 text-red-400 rounded text-sm">Logout</button>
      </aside>
      <main className="flex-1">
        <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}</h1>
        <p className="text-gray-400 mb-6">Your membership is active.</p>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white/5 p-5 rounded-xl border border-white/10"><div className="text-gray-400 text-sm">Active Plan</div><div className="text-xl font-bold text-yellow-500">PREMIUM</div></div>
          <div className="bg-white/5 p-5 rounded-xl border border-white/10"><div className="text-gray-400 text-sm">Expiry</div><div className="text-xl font-bold">2027-01-15</div></div>
          <div className="bg-white/5 p-5 rounded-xl border border-white/10"><div className="text-gray-400 text-sm">Days Left</div><div className="text-xl font-bold">356</div></div>
        </div>
        <div className="mt-6 bg-white/5 p-5 rounded-xl border border-white/10">
          <h3 className="font-bold mb-2">Upcoming Sessions</h3>
          <ul className="text-gray-300 text-sm space-y-1"><li>HIIT — Wed 18:00</li><li>Yoga — Tue 08:00</li></ul>
        </div>
      </main>
    </div>
  )
}
