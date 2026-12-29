import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pencil, X } from 'lucide-react'
import { useGym } from '../context/GymContext'
import type { Trainer } from '../context/GymContext'

export default function Trainers() {
  const { trainers, user, isOwner, bookTrainer } = useGym()
  const nav = useNavigate()
  const [cat, setCat] = useState('All')
  const [bookingTrainer, setBookingTrainer] = useState<Trainer | null>(null)
  const [date, setDate] = useState('2026-12-30')
  const [time, setTime] = useState('08:00')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const cats = ['All', ...Array.from(new Set(trainers.map(t => t.spec)))]
  const list = cat === 'All' ? trainers : trainers.filter(t => t.spec === cat)

  const startBooking = (t: Trainer) => {
    setMessage(null)
    if (!user) {
      nav('/login')
      return
    }
    setBookingTrainer(t)
  }

  const submitBooking = (e: FormEvent) => {
    e.preventDefault()
    if (!bookingTrainer) return
    const res = bookTrainer({
      trainerId: bookingTrainer.id,
      preferredDate: date,
      preferredTime: time,
      notes,
    })
    if (res.ok) {
      setMessage({
        type: 'ok',
        text: `Booked ${bookingTrainer.name} for ${date} at ${time}.`,
      })
      setBookingTrainer(null)
      setNotes('')
    } else {
      setMessage({ type: 'err', text: res.error || 'Could not complete booking.' })
    }
  }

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

      {message && (
        <div
          className={`max-w-xl mx-auto mb-6 px-4 py-3 rounded-lg border text-sm flex items-center justify-between ${
            message.type === 'ok'
              ? 'bg-green-500/10 border-green-500/30 text-green-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          <span>{message.text}</span>
          <Link to="/dashboard?tab=bookings" className="underline text-xs ml-3">
            View Bookings
          </Link>
        </div>
      )}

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
              <button
                type="button"
                onClick={() => startBooking(t)}
                className="mt-3 w-full px-3 py-2 bg-yellow-500 text-black rounded font-semibold hover:bg-yellow-400"
              >
                Book Trainer
              </button>
            </div>
          </div>
        ))}
      </div>

      {bookingTrainer && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={submitBooking}
            className="w-full max-w-md bg-[#121212] border border-yellow-500/40 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Book {bookingTrainer.name}</h2>
              <button
                type="button"
                onClick={() => setBookingTrainer(null)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-400">
              Booking as <span className="text-white font-medium">{user?.name}</span> ({user?.email})
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Preferred Time</label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Goal / Notes (optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Strength training plan, weight loss"
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 py-2 bg-yellow-500 text-black font-semibold rounded hover:bg-yellow-400"
              >
                Confirm Booking
              </button>
              <button
                type="button"
                onClick={() => setBookingTrainer(null)}
                className="px-4 py-2 border border-white/20 rounded text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
