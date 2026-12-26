import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const nav = useNavigate()
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return alert('Fill all fields')
    localStorage.setItem('user', JSON.stringify({ name: 'Member', email }))
    nav('/dashboard')
  }
  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-6 text-center">Login</h1>
      <form onSubmit={submit} className="space-y-4">
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email or mobile" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <div className="relative">
          <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2 text-sm text-gray-400">{show ? 'Hide' : 'Show'}</button>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" /> Remember me</label>
        <button className="w-full py-2 bg-yellow-500 text-black rounded font-semibold">Login</button>
        <p className="text-sm text-center text-gray-400">No account? <Link to="/signup" className="text-yellow-500">Sign Up</Link></p>
      </form>
    </div>
  )
}
