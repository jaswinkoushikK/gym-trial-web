import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Trainers() {
  const { trainers, isOwner } = useGym()
  const [cat, setCat] = useState('All')
  const cats = ['All', ...Array.from(new Set(trainers.map(t => t.spec)))]
  const list = cat === 'All' ? trainers : trainers.filter(t => t.spec === cat)

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold text-center flex-1">Our Trainers</h1>
        {isOwner && (
          <Link
            to="/dashboard?tab=trainers"
            className="px-4 py-2 bg-yellow-500 text-black rounded font-semibold text-sm flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Manage Trainers
          </Link>
        )}
      </div>
      <div className="flex flex-wrap gap-2 justify-center mb-8">
        {cats.map(c => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-4 py-2 rounded ${cat === c ? 'bg-yellow-500 text-black' : 'bg-white/5'}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-4 gap-6">
        {list.map(t => (
          <div key={t.id} className="bg-white/5 rounded-xl overflow-hidden border border-white/10 flex flex-col">
            <img src={t.img} alt={t.name} className="w-full h-48 object-cover" />
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="font-bold">{t.name}</h3>
              <p className="text-yellow-500 text-sm">{t.spec}</p>
              <p className="text-gray-400 text-xs mt-1">{t.exp} yrs • ⭐ {t.rating}</p>
              <p className="text-gray-300 text-sm mt-2 flex-1">{t.bio}</p>
              <Link
                to="/dashboard?tab=sessions"
                className="mt-3 block text-center w-full px-3 py-2 bg-yellow-500 text-black rounded font-semibold"
              >
                Book Trainer
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
