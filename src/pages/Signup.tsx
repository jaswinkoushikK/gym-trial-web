import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useGym } from '../context/GymContext'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', dob: '', gender: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [terms, setTerms] = useState(false)
  const [error, setError] = useState('')
  const nav = useNavigate()
  const { signup } = useGym()
  const u = (k: string, v: string) => setForm({ ...form, [k]: v })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!terms) return setError('Please accept Terms & Conditions.')
    if (!form.name.trim()) return setError('Please enter your full name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Invalid email address.')
    if (form.password.length < 4) return setError('Password must be at least 4 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')

    const res = signup({
      name: form.name,
      email: form.email,
      mobile: form.mobile,
      dob: form.dob,
      gender: form.gender,
      password: form.password,
    })
    if (!res.ok) return setError(res.error || 'Could not create account.')
    nav('/dashboard')
  }

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6 text-center">Sign Up</h1>
      <form onSubmit={submit} className="space-y-3">
        {error && (
          <div className="px-4 py-2 rounded bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}
        <input value={form.name} onChange={e => u('name', e.target.value)} placeholder="Full Name" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <input value={form.email} onChange={e => u('email', e.target.value)} placeholder="Email" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <input value={form.mobile} onChange={e => u('mobile', e.target.value)} placeholder="Mobile" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <input type="date" value={form.dob} onChange={e => u('dob', e.target.value)} className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <select value={form.gender} onChange={e => u('gender', e.target.value)} className="w-full px-4 py-2 bg-white/5 rounded border border-white/10">
          <option value="">Gender (optional)</option><option>Male</option><option>Female</option><option>Other</option>
        </select>
        <div className="relative">
          <input type={show ? 'text' : 'password'} value={form.password} onChange={e => u('password', e.target.value)} placeholder="Password" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2 text-sm text-gray-400">{show ? 'Hide' : 'Show'}</button>
        </div>
        <input type="password" value={form.confirm} onChange={e => u('confirm', e.target.value)} placeholder="Confirm Password" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} /> I accept Terms & Conditions
        </label>
        <button className="w-full py-2 bg-yellow-500 text-black rounded font-semibold">Create Account</button>
        <p className="text-sm text-center text-gray-400">
          Have account? <Link to="/login" className="text-yellow-500">Login</Link>
        </p>
      </form>
    </div>
  )
}
