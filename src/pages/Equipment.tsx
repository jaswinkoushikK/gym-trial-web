import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Pencil } from 'lucide-react'
import { useGym } from '../context/GymContext'

export default function Equipment() {
  const { equipment, isOwner } = useGym()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'maintenance'>('all')

  const cats = ['All', ...Array.from(new Set(equipment.map(e => e.cat)))]
  const underMaintenanceItems = equipment.filter(e => e.underMaintenance)

  const list = equipment.filter(e => {
    const matchesCat = cat === 'All' || e.cat === cat
    const matchesQuery = e.name.toLowerCase().includes(q.toLowerCase())
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'maintenance' ? Boolean(e.underMaintenance) : !e.underMaintenance)
    return matchesCat && matchesQuery && matchesStatus
  })

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold text-center flex-1">Equipment</h1>
        {isOwner && (
          <Link
            to="/dashboard?tab=equipment"
            className="px-4 py-2 bg-yellow-500 text-black rounded font-semibold text-sm flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Manage Equipment
          </Link>
        )}
      </div>

      {underMaintenanceItems.length > 0 && (
        <div className="mb-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-sm text-amber-100">
            <span className="font-semibold text-amber-400">
              {underMaintenanceItems.length} equipment item{underMaintenanceItems.length === 1 ? '' : 's'} currently under maintenance:{' '}
            </span>
            {underMaintenanceItems
              .map(i => (i.maintenanceNote ? `${i.name} (${i.maintenanceNote})` : i.name))
              .join(', ')}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search equipment..."
          className="flex-1 px-4 py-2 bg-white/5 rounded border border-white/10"
        />
        <select
          value={cat}
          onChange={e => setCat(e.target.value)}
          className="px-4 py-2 bg-white/5 rounded border border-white/10"
        >
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as 'all' | 'available' | 'maintenance')}
          className="px-4 py-2 bg-white/5 rounded border border-white/10"
        >
          <option value="all">All Status</option>
          <option value="available">Available</option>
          <option value="maintenance">Under Maintenance</option>
        </select>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {list.map(e => (
          <div
            key={e.id}
            className={`bg-white/5 rounded-xl overflow-hidden border flex flex-col ${
              e.underMaintenance ? 'border-amber-500/60' : 'border-white/10'
            }`}
          >
            <div className="relative">
              <img
                src={e.img}
                alt={e.name}
                className={`w-full h-40 object-cover ${
                  e.underMaintenance ? 'opacity-60 grayscale-[30%]' : ''
                }`}
              />
              {e.underMaintenance ? (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 text-black text-xs font-bold shadow">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Under Maintenance
                </span>
              ) : (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-green-500/90 text-black text-[11px] font-semibold">
                  Available
                </span>
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="font-bold">{e.name}</h3>
              <p className="text-yellow-500 text-xs">{e.cat} • {e.level}</p>
              <p className="text-gray-300 text-sm mt-2 flex-1">{e.desc}</p>
              {e.underMaintenance && (
                <div className="mt-2 px-3 py-1.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
                  {e.maintenanceNote || 'Temporarily unavailable — servicing in progress.'}
                </div>
              )}
              <p className="text-gray-400 text-xs mt-2">Purpose: {e.purpose}</p>
              <p className="text-gray-400 text-xs">Muscles: {e.muscles}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
