import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import SOSModal from '../components/SOSModal'
import { Shield, Users, Activity, Phone, AlertTriangle } from 'lucide-react'

export default function Dashboard({ session }) {
  const [showSOS, setShowSOS] = useState(false)
  const [profile, setProfile] = useState(null)
  const [contactCount, setContactCount] = useState(0)

  useEffect(() => {
    async function load() {
      const { data: p } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      setProfile(p)
      const { count } = await supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('user_id', session.user.id)
      setContactCount(count || 0)
    }
    load()
  }, [session])

  const firstName = profile?.full_name?.split(' ')[0] || session.user.email?.split('@')[0] || 'Guardian'

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Greeting */}
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold">
          Stay Safe, <span className="text-red-400">{firstName}</span> 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1.5">
          Press SOS in an emergency — your live location is sent instantly to all your contacts.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { icon: <Users size={20} className="text-blue-400" />, value: contactCount, label: 'Contacts', color: 'text-blue-400' },
          { icon: <Shield size={20} className="text-emerald-400" />, value: 'Active', label: 'Safety Shield', color: 'text-emerald-400' },
          { icon: <Activity size={20} className="text-red-400" />, value: '24/7', label: 'On Guard', color: 'text-red-400' },
        ].map(({ icon, value, label, color }) => (
          <div key={label} className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 text-center">
            <div className="flex justify-center mb-2">{icon}</div>
            <div className={`text-2xl font-black ${color}`}>{value}</div>
            <div className="text-slate-500 text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* SOS Card */}
      <div className="bg-white/[0.03] border border-white/[0.07] rounded-3xl p-8 mb-6 text-center">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Emergency SOS</p>
        <p className="text-slate-400 text-sm mb-8">
          Tap the button — a 5-second countdown alerts all contacts + nearest police station
        </p>

        {/* SOS Button with rings */}
        <div className="flex justify-center mb-6">
          <div className="relative flex items-center justify-center w-52 h-52 sos-ring">
            <button
              id="sos-button"
              aria-label="Send SOS Emergency Alert"
              onClick={() => setShowSOS(true)}
              className="relative z-10 w-40 h-40 rounded-full flex flex-col items-center justify-center gap-1 cursor-pointer select-none transition-transform duration-150 active:scale-95 hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #ff0022, #cc001a)',
                boxShadow: '0 0 0 0 rgba(255,34,68,0.4)',
                animation: 'sosPulse 2s ease-in-out infinite',
              }}
            >
              <span className="text-4xl font-black text-white leading-none tracking-wide">SOS</span>
              <span className="text-xs text-white/70 font-semibold uppercase tracking-widest">Emergency</span>
            </button>
          </div>
        </div>

        <p className="text-slate-500 text-sm">
          {contactCount === 0
            ? '⚠️ Add emergency contacts first to enable SOS'
            : `Will alert ${contactCount} contact${contactCount !== 1 ? 's' : ''} + nearest police station`}
        </p>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Phone size={16} className="text-blue-400" />
            <span className="font-bold text-sm">How SOS Works</span>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-slate-400 text-sm">
            <li>Press the SOS button</li>
            <li>5-second countdown starts</li>
            <li>Live location is captured</li>
            <li>WhatsApp alerts sent to contacts</li>
            <li>Nearest police station shown</li>
          </ol>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-amber-400" />
            <span className="font-bold text-sm">Safety Tips</span>
          </div>
          <ul className="list-disc list-inside space-y-1.5 text-slate-400 text-sm">
            <li>Add trusted family members</li>
            <li>Keep location permission enabled</li>
            <li>Test SOS with a contact first</li>
            <li>Stay in well-lit areas at night</li>
            <li>Share trip plans with family</li>
          </ul>
        </div>
      </div>

      {showSOS && <SOSModal session={session} onClose={() => setShowSOS(false)} />}
    </div>
  )
}
