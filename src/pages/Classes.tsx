import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Classes() {
  const { user, isOwner, classes, bookedClassIds, sessionBookings, toggleClassBooking } = useGym()
  const nav = useNavigate()
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const handleToggle = (classId: number, name: string, isBooked: boolean) => {
    if (!user) {
      nav('/login')
      return
    }
    const res = toggleClassBooking(classId)
    if (res.ok) {
      setMsg({ type: 'ok', text: isBooked ? `Cancelled ${name}.` : `Booked ${name}!` })
    } else {
      setMsg({ type: 'err', text: res.error || 'Could not update booking.' })
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold text-center flex-1">Fitness Classes</h1>
        {isOwner && (
          <Link
            to="/dashboard?tab=sessions"
            className="px-4 py-2 bg-yellow-500 text-black rounded font-semibold text-sm inline-flex items-center gap-2 hover:bg-yellow-400"
          >
            <Plus className="w-4 h-4" />
            Add / Manage Sessions
          </Link>
        )}
      </div>
      {msg && (
        <div
          className={`max-w-xl mx-auto mb-6 px-4 py-2 rounded border text-sm text-center ${
            msg.type === 'ok'
              ? 'bg-green-500/10 border-green-500/30 text-green-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {msg.text}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-6">
        {classes.map(c => {
          const isBooked = bookedClassIds.includes(c.id)
          const bookedCount = sessionBookings.filter(b => b.classId === c.id).length
          const emptyCount = Math.max(0, c.seats - bookedCount)
          const isFull = !isBooked && emptyCount === 0
          return (
            <div key={c.id} className="bg-white/5 p-6 rounded-xl border border-white/10">
              <div className="flex justify-between items-start gap-2">
                <h3 className="text-xl font-bold">{c.name}</h3>
                <span className="text-yellow-500 text-sm shrink-0">
                  {bookedCount}/{c.seats} booked • {emptyCount} empty
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-1">{c.trainer} • {c.date} {c.time} • {c.dur} min</p>
              <p className="text-gray-300 text-sm mt-2">{c.desc}</p>
              <button
                disabled={isFull}
                onClick={() => handleToggle(c.id, c.name, isBooked)}
                className={`mt-4 px-4 py-2 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
                  isBooked ? 'bg-red-500 text-white' : 'bg-yellow-500 text-black'
                }`}
              >
                {isBooked ? 'Cancel' : isFull ? 'Full' : 'Book'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
