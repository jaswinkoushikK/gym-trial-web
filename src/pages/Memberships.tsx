import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Memberships() {
  const { plans, isOwner } = useGym()
  const [billing, setBilling] = useState('monthly')
  const mult = billing === 'quarterly' ? 2.8 : billing === 'half' ? 5.5 : billing === 'yearly' ? 10 : 1

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold text-center flex-1">Membership Plans</h1>
        {isOwner && (
          <Link
            to="/dashboard?tab=subscriptions"
            className="px-4 py-2 bg-yellow-500 text-black rounded font-semibold text-sm flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Manage Subscriptions
          </Link>
        )}
      </div>
      <div className="flex justify-center gap-2 mb-10">
        {['monthly', 'quarterly', 'half', 'yearly'].map(b => (
          <button
            key={b}
            onClick={() => setBilling(b)}
            className={`px-4 py-2 rounded capitalize ${billing === b ? 'bg-yellow-500 text-black' : 'bg-white/5'}`}
          >
            {b}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map(p => (
          <div
            key={p.id}
            className={`bg-white/5 p-8 rounded-xl border flex flex-col ${p.popular ? 'border-yellow-500' : 'border-white/10'}`}
          >
            <h3 className="text-xl font-bold">{p.name}</h3>
            <div className="text-3xl font-bold text-yellow-500 my-4">₹{Math.round(p.price * mult)}</div>
            <p className="text-gray-400 text-sm mb-4">{p.desc}</p>
            <ul className="space-y-2 text-gray-300 mb-6 flex-1">
              {p.benefits.map(b => <li key={b}>• {b}</li>)}
            </ul>
            <Link to="/signup" className="block text-center px-4 py-2 bg-yellow-500 text-black rounded font-semibold">
              Choose Plan
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
