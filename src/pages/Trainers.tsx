import { useState } from 'react'
import { trainers } from '../data/mock'

export default function Trainers() {
  const [cat, setCat] = useState('All')
  const cats = ['All', 'Strength Training', 'Yoga', 'Cardio Training', 'Functional Training']
  const list = cat === 'All' ? trainers : trainers.filter(t => t.spec === cat)
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold mb-6 text-center">Our Trainers</h1>
      <div className="flex flex-wrap gap-2 justify-center mb-8">
        {cats.map(c => <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded ${cat === c ? 'bg-yellow-500 text-black' : 'bg-white/5'}`}>{c}</button>)}
      </div>
      <div className="grid md:grid-cols-4 gap-6">
        {list.map(t => (
          <div key={t.id} className="bg-white/5 rounded-xl overflow-hidden border border-white/10">
            <img src={t.img} alt={t.name} className="w-full h-48 object-cover" />
            <div className="p-4">
              <h3 className="font-bold">{t.name}</h3>
              <p className="text-yellow-500 text-sm">{t.spec}</p>
              <p className="text-gray-400 text-xs mt-1">{t.exp} yrs • ⭐ {t.rating}</p>
              <p className="text-gray-300 text-sm mt-2">{t.bio}</p>
              <button className="mt-3 w-full px-3 py-2 bg-yellow-500 text-black rounded font-semibold">Book Trainer</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
