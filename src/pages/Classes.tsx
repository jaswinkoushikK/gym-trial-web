import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Plus, Unlock } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Classes() {
  const {
    user,
    isOwner,
    classes,
    bookedClassIds,
    sessionBookings,
    toggleClassBooking,
    hasApprovedPtAccess,
    getPtPlanStatus,
    getPtPurchaseForUser,
    bookPtSessionCount,
  } = useGym()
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
          const isPt = Boolean(c.isPersonalTraining)
          const ptUnlocked = !isPt || hasApprovedPtAccess(c.ptPlanId)
          const ptStatus = isPt && c.ptPlanId ? getPtPlanStatus(c.ptPlanId) : 'None'
          const ptPurchase = isPt && c.ptPlanId ? getPtPurchaseForUser(c.ptPlanId) : undefined
          const ptTotal = c.seats
          const ptUsed = ptPurchase?.sessionsUsed || 0
          const ptLeft = Math.max(0, ptTotal - ptUsed)
          const ptPct = ptTotal > 0 ? Math.min(100, Math.round((ptUsed / ptTotal) * 100)) : 0

          return (
            <div
              key={c.id}
              className={`bg-white/5 p-6 rounded-xl border flex flex-col ${
                isPt && !ptUnlocked
                  ? 'border-amber-500/40'
                  : isPt && ptUnlocked
                    ? 'border-green-500/40'
                    : 'border-white/10'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold">{c.name}</h3>
                  {isPt && !isOwner && !ptUnlocked && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                      <Lock className="w-3 h-3" />
                      {ptStatus === 'Pending' ? 'Pending Approval' : 'PT Locked'}
                    </span>
                  )}
                  {isPt && (isOwner || ptUnlocked) && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-green-500/20 text-green-300 font-semibold border border-green-500/30">
                      <Unlock className="w-3 h-3" />
                      Personal Training
                    </span>
                  )}
                </div>
                <span className="text-yellow-500 text-sm shrink-0">
                  {isPt && !isOwner && ptUnlocked
                    ? `${ptUsed}/${ptTotal} booked • ${ptLeft} left`
                    : isPt
                      ? `${c.seats} sessions total`
                      : `${bookedCount}/${c.seats} booked • ${emptyCount} empty`}
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-1">{c.trainer} • {c.date} {c.time} • {c.dur} min</p>
              <p className="text-gray-300 text-sm mt-2 flex-1">{c.desc}</p>
              {isPt && !isOwner && ptUnlocked && (
                <div className="mt-3 p-3 rounded-lg bg-black/30 border border-green-500/25 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-green-300">Sessions Booked: {ptUsed} / {ptTotal}</span>
                    <span className="text-gray-300">{ptLeft} remaining</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-green-500 transition-all"
                      style={{ width: `${ptPct}%` }}
                    />
                  </div>
                </div>
              )}
              {isPt && !isOwner && !ptUnlocked ? (
                <Link
                  to={user ? '/dashboard?tab=pt' : '/login'}
                  className="mt-4 self-start px-4 py-2 rounded font-semibold text-sm bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 inline-flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  {ptStatus === 'Pending'
                    ? 'Pending Owner Approval'
                    : 'Unlock via Personal Trainer Plan'}
                </Link>
              ) : isPt && !isOwner && ptUnlocked && c.ptPlanId ? (
                <button
                  disabled={ptLeft === 0}
                  onClick={() => {
                    const res = bookPtSessionCount(c.ptPlanId!)
                    if (res.ok) {
                      setMsg({ type: 'ok', text: `Booked session ${ptUsed + 1} of ${ptTotal} for ${c.name}!` })
                    } else {
                      setMsg({ type: 'err', text: res.error || 'Could not book PT session.' })
                    }
                  }}
                  className="mt-4 self-start px-4 py-2 rounded font-semibold text-sm bg-yellow-500 hover:bg-yellow-400 text-black disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {ptLeft === 0
                    ? `All ${ptTotal}/${ptTotal} Sessions Booked`
                    : `Book Session (${ptUsed + 1}/${ptTotal})`}
                </button>
              ) : (
                <button
                  disabled={isFull}
                  onClick={() => handleToggle(c.id, c.name, isBooked)}
                  className={`mt-4 self-start px-4 py-2 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
                    isBooked ? 'bg-red-500 text-white' : 'bg-yellow-500 text-black'
                  }`}
                >
                  {isBooked ? 'Cancel' : isFull ? 'Full' : 'Book'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
