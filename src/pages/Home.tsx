import { Link } from 'react-router-dom'
import { stats, testimonials } from '../data/mock'
import { useGym } from '../context/GymContext'

export default function Home() {
  const { plans, trainers } = useGym()

  return (
    <div>
      <section className="relative h-[80vh] flex items-center justify-center text-center">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600')] bg-cover bg-center opacity-40" />
        <div className="relative z-10 px-6">
          <h1 className="text-5xl md:text-7xl font-bold mb-4">BUILD YOUR STRONGER SELF.</h1>
          <p className="text-gray-300 max-w-2xl mx-auto mb-8">Premium training, elite coaches, world-class equipment. Join IRONVAULT Fitness today.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/memberships" className="px-6 py-3 bg-yellow-500 text-black font-semibold rounded">Explore Memberships</Link>
            <Link to="/signup" className="px-6 py-3 border border-white/30 rounded hover:border-yellow-500">Join Now</Link>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(s => (
            <div key={s.label} className="bg-white/5 p-6 rounded-xl text-center border border-white/10">
              <div className="text-4xl font-bold text-yellow-500">{s.value}+</div>
              <div className="text-gray-400 mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Featured Memberships</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map(p => (
            <div key={p.id} className={`bg-white/5 p-8 rounded-xl border ${p.popular ? 'border-yellow-500' : 'border-white/10'}`}>
              <h3 className="text-xl font-bold">{p.name}</h3>
              <div className="text-3xl font-bold text-yellow-500 my-4">₹{p.price}/mo</div>
              <ul className="space-y-2 text-gray-300 mb-6">
                {p.benefits.map(b => <li key={b}>• {b}</li>)}
              </ul>
              <Link to="/memberships" className="block text-center px-4 py-2 bg-yellow-500 text-black rounded font-semibold">Choose Plan</Link>
            </div>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Featured Trainers</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {trainers.map(t => (
            <div key={t.id} className="bg-white/5 rounded-xl overflow-hidden border border-white/10">
              <img src={t.img} alt={t.name} className="w-full h-48 object-cover" />
              <div className="p-4">
                <h3 className="font-bold">{t.name}</h3>
                <p className="text-yellow-500 text-sm">{t.spec}</p>
                <p className="text-gray-400 text-xs mt-1">{t.exp} yrs • ⭐ {t.rating}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Testimonials</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map(t => (
            <div key={t.name} className="bg-white/5 p-6 rounded-xl border border-white/10">
              <p className="text-gray-300 italic">"{t.text}"</p>
              <div className="mt-4 font-semibold">{t.name}</div>
              <div className="text-yellow-500">{'★'.repeat(t.rating)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
