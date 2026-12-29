import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Admin() {
  const { user, isOwner, trainers, plans } = useGym()

  if (!isOwner) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-yellow-500/10 border border-yellow-500/40 flex items-center justify-center">
          <Lock className="w-6 h-6 text-yellow-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Owner Access Required</h1>
        <p className="text-gray-400 text-sm mb-6">
          Only the gym owner can access admin controls and edit trainer profiles or subscription plans.
        </p>
        <Link
          to={user ? '/dashboard' : '/login'}
          className="inline-block px-6 py-2 bg-yellow-500 text-black rounded font-semibold text-sm"
        >
          {user ? 'Back to Dashboard' : 'Login as Owner'}
        </Link>
      </div>
    )
  }

  const stats = [
    { label: 'Total Customers', value: 4820 },
    { label: 'Active Trainers', value: trainers.length },
    { label: 'Subscription Plans', value: plans.length },
    { label: 'Revenue (₹)', value: '12.4L' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Owner Admin Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="bg-white/5 p-5 rounded-xl border border-white/10">
            <div className="text-gray-400 text-sm">{s.label}</div>
            <div className="text-2xl font-bold text-yellow-500">{s.value}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/dashboard?tab=trainers"
          className="px-5 py-2.5 bg-yellow-500 text-black font-semibold rounded text-sm"
        >
          Edit Trainer Profiles
        </Link>
        <Link
          to="/dashboard?tab=subscriptions"
          className="px-5 py-2.5 border border-yellow-500/40 text-yellow-400 rounded text-sm"
        >
          Edit Subscription Plans
        </Link>
      </div>
    </div>
  )
}
