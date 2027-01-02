import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CreditCard, Lock, UserX } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Admin() {
  const {
    user,
    isOwner,
    trainers,
    plans,
    equipment,
    members,
    trainerBookings,
    sessionBookings,
    notifyPendingFees,
    notifyAbsentMembers,
    notifyExpiringMembers,
  } = useGym()
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [nowMs] = useState(() => Date.now())

  if (!isOwner) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-yellow-500/10 border border-yellow-500/40 flex items-center justify-center">
          <Lock className="w-6 h-6 text-yellow-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Owner Access Required</h1>
        <p className="text-gray-400 text-sm mb-6">
          Only the gym owner can access admin controls and edit trainer profiles, subscriptions, or equipment.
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

  const maintenanceCount = equipment.filter(e => e.underMaintenance).length
  const pendingFeeCount = members.filter(
    m => m.feeStatus === 'Pending' || m.feeStatus === 'Overdue',
  ).length
  const absentCount = members.filter(m => m.daysAbsent >= 2).length
  const expiringCount = members.filter(m => {
    const exp = m.expiry || m.feeDueDate
    if (!exp) return false
    const days = Math.ceil((new Date(exp).getTime() - nowMs) / (1000 * 60 * 60 * 24))
    return days <= 7
  }).length

  const stats = [
    { label: 'Trainer Bookings', value: trainerBookings.length },
    { label: 'Session Bookings', value: sessionBookings.length },
    { label: 'Trainers', value: trainers.length },
    { label: 'Equipment Items', value: equipment.length },
    { label: 'Under Maintenance', value: maintenanceCount, warn: maintenanceCount > 0 },
    { label: 'Subscription Plans', value: plans.length },
  ]

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Owner Admin Dashboard</h1>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {stats.map(s => (
          <div
            key={s.label}
            className={`bg-white/5 p-5 rounded-xl border ${s.warn ? 'border-amber-500/50' : 'border-white/10'}`}
          >
            <div className="text-gray-400 text-sm">{s.label}</div>
            <div className={`text-2xl font-bold ${s.warn ? 'text-amber-400' : 'text-yellow-500'}`}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <button
          type="button"
          onClick={() => {
            const res = notifyAbsentMembers()
            setNotice(
              res.ok
                ? { type: 'ok', text: `Sent customer attendance alerts to ${res.count} member${res.count === 1 ? '' : 's'} absent 2+ days.` }
                : { type: 'err', text: res.error || 'Could not send attendance alerts.' },
            )
          }}
          className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-semibold rounded text-sm flex items-center gap-2"
        >
          <UserX className="w-4 h-4" />
          Send Attendance Alerts ({absentCount})
        </button>
        <button
          type="button"
          onClick={() => {
            const res = notifyPendingFees()
            setNotice(
              res.ok
                ? { type: 'ok', text: `Sent customer fees alerts to ${res.count} member${res.count === 1 ? '' : 's'}.` }
                : { type: 'err', text: res.error || 'Could not send fees alerts.' },
            )
          }}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded text-sm flex items-center gap-2"
        >
          <CreditCard className="w-4 h-4" />
          Send Fees Alerts ({pendingFeeCount})
        </button>
        <button
          type="button"
          onClick={() => {
            const res = notifyExpiringMembers()
            setNotice(
              res.ok
                ? { type: 'ok', text: `Sent membership expiry alerts to ${res.count} member${res.count === 1 ? '' : 's'}.` }
                : { type: 'err', text: res.error || 'Could not send expiry alerts.' },
            )
          }}
          className="px-5 py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-semibold rounded text-sm flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4" />
          Send Expiry Alerts ({expiringCount})
        </button>
        <Link
          to="/dashboard?tab=attendance"
          className="px-5 py-2.5 border border-yellow-500/40 text-yellow-400 rounded text-sm"
        >
          Mark Trainer Attendance
        </Link>
        <Link
          to="/dashboard?tab=bookings"
          className="px-5 py-2.5 bg-yellow-500 text-black font-semibold rounded text-sm"
        >
          View All Bookings
        </Link>
        <Link
          to="/dashboard?tab=trainers"
          className="px-5 py-2.5 border border-yellow-500/40 text-yellow-400 rounded text-sm"
        >
          Edit Trainer Profiles
        </Link>
        <Link
          to="/dashboard?tab=subscriptions"
          className="px-5 py-2.5 border border-yellow-500/40 text-yellow-400 rounded text-sm"
        >
          Edit Subscription Plans
        </Link>
        <Link
          to="/dashboard?tab=equipment"
          className="px-5 py-2.5 border border-yellow-500/40 text-yellow-400 rounded text-sm"
        >
          Edit Equipment
        </Link>
      </div>

      {notice && (
        <div
          className={`mb-6 px-4 py-3 rounded-lg border text-sm flex items-center justify-between ${
            notice.type === 'ok'
              ? 'bg-green-500/10 border-green-500/30 text-green-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          <span>{notice.text}</span>
          <Link to="/dashboard?tab=notifications" className="underline text-xs ml-3">
            View Notifications
          </Link>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white/5 p-5 rounded-xl border border-white/10">
          <h2 className="font-bold text-lg mb-3">Recent Trainer Bookings</h2>
          {trainerBookings.length === 0 ? (
            <p className="text-gray-400 text-sm">No trainer bookings yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {trainerBookings.map(b => (
                <li key={b.id} className="flex justify-between gap-2 border-b border-white/10 pb-2 last:border-0">
                  <div>
                    <div className="font-medium">{b.memberName} <span className="text-gray-400 text-xs">({b.memberEmail})</span></div>
                    <div className="text-yellow-500 text-xs">Trainer: {b.trainerName}</div>
                  </div>
                  <div className="text-right text-xs text-gray-400 shrink-0">
                    <div>{b.preferredDate}</div>
                    <div>{b.preferredTime}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white/5 p-5 rounded-xl border border-white/10">
          <h2 className="font-bold text-lg mb-3">Recent Session Bookings</h2>
          {sessionBookings.length === 0 ? (
            <p className="text-gray-400 text-sm">No session bookings yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {sessionBookings.map(b => (
                <li key={b.id} className="flex justify-between gap-2 border-b border-white/10 pb-2 last:border-0">
                  <div>
                    <div className="font-medium">{b.memberName} <span className="text-gray-400 text-xs">({b.memberEmail})</span></div>
                    <div className="text-yellow-500 text-xs">{b.className} • {b.trainerName}</div>
                  </div>
                  <div className="text-right text-xs text-gray-400 shrink-0">
                    <div>{b.schedule}</div>
                    <div>{b.bookedAt}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
