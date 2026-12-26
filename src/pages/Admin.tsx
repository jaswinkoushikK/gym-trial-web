export default function Admin() {
  const stats = [
    { label: 'Total Customers', value: 4820 },
    { label: 'Active Memberships', value: 3910 },
    { label: 'Expired', value: 910 },
    { label: 'Revenue (₹)', value: '12.4L' },
  ]
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => <div key={s.label} className="bg-white/5 p-5 rounded-xl border border-white/10"><div className="text-gray-400 text-sm">{s.label}</div><div className="text-2xl font-bold text-yellow-500">{s.value}</div></div>)}
      </div>
      <p className="text-gray-400">Manage customers, plans, trainers, equipment, classes, bookings and payments from here. (Demo admin view)</p>
    </div>
  )
}
