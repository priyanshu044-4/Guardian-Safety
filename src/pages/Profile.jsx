import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { User, Phone, Mail, Save, LogOut, Shield } from 'lucide-react'

export default function Profile({ session }) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (data) { setFullName(data.full_name || ''); setPhone(data.phone || '') }
      setLoading(false)
    }
    load()
  }, [session])

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase.from('profiles').upsert({
      id: session.user.id, full_name: fullName, phone, updated_at: new Date().toISOString(),
    })
    setSaving(false)
    if (error) showToast(error.message, 'error')
    else showToast('Profile updated successfully!')
  }

  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : session.user.email?.[0]?.toUpperCase()

  const inputClass = 'w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200'

  if (loading) return (
    <div className="flex justify-center items-center pt-24">
      <span className="w-10 h-10 border-2 border-white/10 border-t-red-500 rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-extrabold mb-1">My Profile</h1>
      <p className="text-slate-400 text-sm mb-7">Your personal details used in SOS alerts</p>

      {/* Profile Header Card */}
      <div className="flex items-center gap-5 p-5 bg-white/[0.03] border border-white/[0.07] rounded-2xl mb-5">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-rose-400 flex items-center justify-center text-2xl font-black text-white shrink-0">
          {initials}
        </div>
        <div>
          <div className="text-xl font-extrabold">{fullName || 'Add your name'}</div>
          <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-1">
            <Mail size={13} /> {session.user.email}
          </div>
          {phone && (
            <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-0.5">
              <Phone size={13} /> {phone}
            </div>
          )}
        </div>
      </div>

      {/* Edit Form */}
      <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5 mb-5">
        <h2 className="font-bold text-base mb-4">Edit Information</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Full Name</label>
            <div className="relative">
              <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
              <input className={inputClass} placeholder="Your full name" value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Your Phone Number</label>
            <div className="relative">
              <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
              <input className={inputClass} type="tel" placeholder="+91 XXXXX XXXXX" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Email (Cannot Change)</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
              <input className={`${inputClass} opacity-50 cursor-not-allowed`} value={session.user.email} readOnly />
            </div>
          </div>
          <button id="save-profile-btn" type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 hover:from-red-500 hover:to-rose-400 transition-all duration-200 disabled:opacity-50">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={15} /> Save Profile</>}
          </button>
        </form>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 p-4 mb-5 bg-red-500/[0.06] border border-red-500/25 rounded-2xl">
        <Shield size={18} className="text-red-400 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold text-red-400 text-sm mb-0.5">🔐 Your Data is Private</div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Your profile and contacts are protected by Row Level Security in Supabase. Only you can access your data. Location is only shared when you press SOS.
          </p>
        </div>
      </div>

      {/* Logout */}
      <button id="logout-btn" onClick={() => supabase.auth.signOut()}
        className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 border border-red-500/40 text-red-400 font-bold rounded-2xl hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200">
        <LogOut size={15} /> Sign Out
      </button>

      {toast && (
        <div className={`fixed bottom-6 right-5 flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium shadow-xl animate-toast-in z-50 ${
          toast.type === 'success'
            ? 'bg-[#0d1829] border-emerald-500/40 text-emerald-400'
            : 'bg-[#0d1829] border-red-500/40 text-red-400'
        }`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.msg}
        </div>
      )}
    </div>
  )
}
