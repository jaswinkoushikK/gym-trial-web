import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Equipment() {
  const { equipment, isOwner } = useGym()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const cats = ['All', ...Array.from(new Set(equipment.map(e => e.cat)))]
  const list = equipment.filter(
    e => (cat === 'All' || e.cat === cat) && e.name.toLowerCase().includes(q.toLowerCase()),
  )

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold text-center flex-1">Equipment</h1>
        {isOwner && (
          <Link
            to="/dashboard?tab=equipment"
            className="px-4 py-2 bg-yellow-500 text-black rounded font-semibold text-sm flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Manage Equipment
          </Link>
        )}
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search equipment..."
          className="flex-1 px-4 py-2 bg-white/5 rounded border border-white/10"
        />
        <select
          value={cat}
          onChange={e => setCat(e.target.value)}
          className="px-4 py-2 bg-white/5 rounded border border-white/10"
        >
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {list.map(e => (
          <div key={e.id} className="bg-white/5 rounded-xl overflow-hidden border border-white/10">
            <img src={e.img} alt={e.name} className="w-full h-40 object-cover" />
            <div className="p-4">
              <h3 className="font-bold">{e.name}</h3>
              <p className="text-yellow-500 text-xs">{e.cat} • {e.level}</p>
              <p className="text-gray-300 text-sm mt-2">{e.desc}</p>
              <p className="text-gray-400 text-xs mt-2">Purpose: {e.purpose}</p>
              <p className="text-gray-400 text-xs">Muscles: {e.muscles}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
