import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [msg, setMsg] = useState('')
  const [isErr, setIsErr] = useState(false)
  const [sending, setSending] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) {
      setIsErr(true)
      return setMsg('Fill required fields')
    }
    setSending(true)
    setIsErr(false)
    if (supabase) {
      const { error } = await supabase.from('contact_messages').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      })
      if (error) {
        setIsErr(true)
        setMsg(`Could not send message: ${error.message}`)
        setSending(false)
        return
      }
    }
    setMsg('Message sent successfully!')
    setForm({ name: '', email: '', subject: '', message: '' })
    setSending(false)
  }

  const u = (k: string, v: string) => setForm({ ...form, [k]: v })

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-8">
      <div>
        <h1 className="text-4xl font-bold mb-4">Contact</h1>
        <p className="text-gray-300">IRONVAULT Fitness HQ</p>
        <p className="text-gray-400 mt-2">123 Fitness Ave, Mumbai</p>
        <p className="text-gray-400">+91 98765 43210</p>
        <p className="text-gray-400">info@ironvault.fit</p>
        <p className="text-gray-400 mt-2">Mon-Sun 5am-11pm</p>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <input value={form.name} onChange={e => u('name', e.target.value)} placeholder="Name" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <input value={form.email} onChange={e => u('email', e.target.value)} placeholder="Email" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <input value={form.subject} onChange={e => u('subject', e.target.value)} placeholder="Subject" className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <textarea value={form.message} onChange={e => u('message', e.target.value)} placeholder="Message" rows={4} className="w-full px-4 py-2 bg-white/5 rounded border border-white/10" />
        <button disabled={sending} className="px-6 py-2 bg-yellow-500 text-black rounded font-semibold disabled:opacity-60">
          {sending ? 'Sending...' : 'Send'}
        </button>
        {msg && <p className={`${isErr ? 'text-red-400' : 'text-green-400'} text-sm`}>{msg}</p>}
      </form>
    </div>
  )
}
