import { classes } from '../data/mock'
import { useGym } from '../context/GymContext'

export default function Classes() {
  const { bookedClassIds, toggleClassBooking } = useGym()

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold mb-6 text-center">Fitness Classes</h1>
      <div className="grid md:grid-cols-2 gap-6">
        {classes.map(c => {
          const isBooked = bookedClassIds.includes(c.id)
          return (
            <div key={c.id} className="bg-white/5 p-6 rounded-xl border border-white/10">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold">{c.name}</h3>
                <span className="text-yellow-500">{c.seats} seats</span>
              </div>
              <p className="text-gray-400 text-sm mt-1">{c.trainer} • {c.date} {c.time} • {c.dur} min</p>
              <p className="text-gray-300 text-sm mt-2">{c.desc}</p>
              <button
                onClick={() => toggleClassBooking(c.id)}
                className={`mt-4 px-4 py-2 rounded font-semibold ${isBooked ? 'bg-red-500 text-white' : 'bg-yellow-500 text-black'}`}
              >
                {isBooked ? 'Cancel' : 'Book'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
