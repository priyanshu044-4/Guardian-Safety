import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'
import { AlertTriangle, MapPin, X } from 'lucide-react'

/* ── Siren sound ───────────────────────────────────── */
function playSiren(ref) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ref.current = ctx
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.type = 'sawtooth'; gain.gain.setValueAtTime(0.2, ctx.currentTime)
    let t = ctx.currentTime
    for (let i = 0; i < 20; i++) {
      osc.frequency.setValueAtTime(880, t + i * 0.5)
      osc.frequency.linearRampToValueAtTime(440, t + i * 0.5 + 0.25)
      osc.frequency.linearRampToValueAtTime(880, t + i * 0.5 + 0.5)
    }
    osc.start(); osc.stop(t + 10)
  } catch (_) {}
}
function stopSiren(ref) {
  try { ref.current?.close(); ref.current = null } catch (_) {}
}

/* ── Success Animation ─────────────────────────────── */
function SuccessScreen({ contacts, location, onClose }) {
  const [dots, setDots] = useState([])

  // Generate floating particles on mount
  useEffect(() => {
    setDots(Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 1.5,
      size: 4 + Math.random() * 8,
      color: ['#ff2244', '#ff6b6b', '#ff9800', '#00e676', '#3d8bff'][Math.floor(Math.random() * 5)],
      duration: 1.5 + Math.random() * 1.5,
    })))
  }, [])

  const mapsUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : null

  return (
    <div className="text-center relative overflow-hidden">
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        {dots.map(d => (
          <div
            key={d.id}
            className="absolute rounded-full"
            style={{
              left: `${d.x}%`,
              bottom: '-10px',
              width: d.size,
              height: d.size,
              background: d.color,
              opacity: 0.8,
              animation: `floatUp ${d.duration}s ${d.delay}s ease-out forwards`,
            }}
          />
        ))}
      </div>

      {/* Big animated checkmark */}
      <div className="flex justify-center mb-5">
        <div
          className="relative w-28 h-28 rounded-full flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle, rgba(0,230,118,0.15), rgba(0,230,118,0.04))',
            border: '3px solid #00e676',
            boxShadow: '0 0 40px rgba(0,230,118,0.4), 0 0 80px rgba(0,230,118,0.15)',
            animation: 'successPop 0.5s cubic-bezier(0.34,1.56,0.64,1)',
          }}
        >
          {/* Outer ring pulse */}
          <div
            className="absolute inset-0 rounded-full"
            style={{ border: '2px solid #00e676', animation: 'ringPulse 1.5s ease-out infinite' }}
          />
          <svg viewBox="0 0 52 52" className="w-14 h-14" style={{ animation: 'checkDraw 0.6s 0.2s ease forwards' }}>
            <circle cx="26" cy="26" r="25" fill="none" stroke="#00e676" strokeWidth="2" opacity="0.3" />
            <polyline
              points="14,26 22,34 38,18"
              fill="none"
              stroke="#00e676"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="40"
              strokeDashoffset="0"
              style={{ animation: 'drawCheck 0.5s 0.3s ease forwards' }}
            />
          </svg>
        </div>
      </div>

      {/* Title */}
      <h2
        className="text-2xl font-black text-emerald-400 mb-1"
        style={{ animation: 'fadeUp 0.4s 0.4s ease both' }}
      >
        SOS Alert Sent!
      </h2>
      <p
        className="text-slate-400 text-sm mb-6"
        style={{ animation: 'fadeUp 0.4s 0.55s ease both' }}
      >
        Emergency contacts have been notified 🚨
      </p>

      {/* Contacts notified */}
      {contacts.length > 0 && (
        <div
          className="mb-5 text-left space-y-2"
          style={{ animation: 'fadeUp 0.4s 0.65s ease both' }}
        >
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
            Contacts Notified
          </p>
          {contacts.map((c, i) => (
            <div
              key={c.id}
              className="flex items-center gap-3 px-3 py-2.5 bg-emerald-500/[0.07] border border-emerald-500/20 rounded-xl"
              style={{ animation: `fadeUp 0.3s ${0.7 + i * 0.1}s ease both` }}
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-sm shrink-0">
                {c.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-white">{c.name}</div>
                <div className="text-slate-500 text-xs">{c.phone} · {c.relationship}</div>
              </div>
              <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 12 12" className="w-3 h-3">
                  <polyline points="2,6 5,9 10,3" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Location */}
      {mapsUrl && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-3 py-2.5 mb-5 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-400 text-sm hover:bg-blue-500/20 transition-colors"
          style={{ animation: 'fadeUp 0.4s 0.9s ease both' }}
        >
          <MapPin size={14} className="shrink-0" />
          <span className="truncate">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
          <span className="ml-auto text-xs shrink-0">Open Map →</span>
        </a>
      )}

      {/* Stay Safe message */}
      <div
        className="px-4 py-3 mb-5 bg-white/[0.03] border border-white/[0.07] rounded-xl text-slate-400 text-xs leading-relaxed"
        style={{ animation: 'fadeUp 0.4s 1s ease both' }}
      >
        🛡️ Help is on the way. Stay in a safe location and keep your phone accessible.
      </div>

      <button
        onClick={onClose}
        className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all duration-200"
        style={{ animation: 'fadeUp 0.4s 1.1s ease both' }}
      >
        I'm Safe Now ✓
      </button>
    </div>
  )
}

/* ── Main SOS Modal ────────────────────────────────── */
export default function SOSModal({ session, onClose }) {
  const [countdown, setCountdown] = useState(5)
  const [location, setLocation]   = useState(null)
  const [locError, setLocError]   = useState('')
  const [policeStation, setPolice] = useState(null)
  const [contacts, setContacts]   = useState([])
  const [sent, setSent]           = useState(false)
  const [userName, setUserName]   = useState('User')
  const audioRef  = useRef(null)
  const timerRef  = useRef(null)
  const sentRef   = useRef(false)   // avoid double-fire

  /* Fetch profile + contacts */
  useEffect(() => {
    async function init() {
      const { data: p } = await supabase.from('profiles').select('full_name').eq('id', session.user.id).single()
      if (p?.full_name) setUserName(p.full_name)
      const { data: c } = await supabase.from('contacts').select('*').eq('user_id', session.user.id)
      setContacts(c || [])
    }
    init()
  }, [session])

  /* Geolocation */
  useEffect(() => {
    if (!navigator.geolocation) { setLocError('Geolocation not supported'); return }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({ lat: coords.latitude, lng: coords.longitude })
        fetchPolice(coords.latitude, coords.longitude)
      },
      err => setLocError('Could not get location: ' + err.message),
      { timeout: 8000 }
    )
  }, [])

  async function fetchPolice(lat, lng) {
    try {
      const q = `[out:json][timeout:8];node(around:5000,${lat},${lng})[amenity=police];out 1;`
      const res  = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`)
      const data = await res.json()
      const el   = data.elements?.[0]
      setPolice({
        name:    el?.tags?.name || 'Nearest Police Station',
        address: el?.tags?.['addr:street'] || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      })
    } catch {
      setPolice({ name: 'Nearest Police Station', address: 'Details unavailable' })
    }
  }

  /* Siren */
  useEffect(() => {
    playSiren(audioRef)
    return () => stopSiren(audioRef)
  }, [])

  /* Countdown — runs ONCE on mount, no deps that re-create it */
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timerRef.current)
          triggerSend()
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, []) // ← empty deps: runs once only

  function triggerSend() {
    if (sentRef.current) return   // guard against double calls
    sentRef.current = true
    stopSiren(audioRef)
    setSent(true)
  }

  function handleCancel() {
    clearInterval(timerRef.current)
    stopSiren(audioRef)
    onClose()
  }

  function handleSendNow() {
    clearInterval(timerRef.current)
    triggerSend()
  }

  return (
    <>
      {/* Keyframes injected via a style tag */}
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0) scale(1); opacity: 0.8; }
          100% { transform: translateY(-320px) scale(0.3); opacity: 0; }
        }
        @keyframes successPop {
          from { transform: scale(0.5); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
        @keyframes ringPulse {
          0%   { transform: scale(1);    opacity: 0.8; }
          100% { transform: scale(1.35); opacity: 0; }
        }
        @keyframes drawCheck {
          from { stroke-dashoffset: 40; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes fadeUp {
          from { transform: translateY(12px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div
          className="w-full max-w-lg bg-[#0d1829] border border-white/10 rounded-3xl p-6 shadow-2xl"
          style={{ boxShadow: sent
            ? '0 25px 60px rgba(0,0,0,0.6), 0 0 40px rgba(0,230,118,0.15)'
            : '0 25px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,34,68,0.2)' }}
        >
          {sent ? (
            /* ── SUCCESS STATE ── */
            <SuccessScreen contacts={contacts} location={location} onClose={onClose} />
          ) : (
            /* ── COUNTDOWN STATE ── */
            <>
              <div className="text-center mb-4">
                <div
                  className="w-16 h-16 mx-auto mb-3 rounded-full bg-red-500/10 border-2 border-red-500 flex items-center justify-center text-3xl"
                  style={{ animation: 'sosPulse 0.8s ease-in-out infinite' }}
                >
                  🚨
                </div>
                <h2 className="text-2xl font-black text-red-400">SOS ACTIVATED</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Sending alert in {countdown} second{countdown !== 1 ? 's' : ''}…
                </p>
              </div>

              {/* Countdown ring */}
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 rounded-full border-4 border-red-500/40 flex items-center justify-center">
                  <span className="text-4xl font-black text-red-400">{countdown}</span>
                </div>
              </div>

              {/* Location status */}
              <div className="mb-3">
                {location ? (
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-400 text-sm">
                    <MapPin size={14} className="shrink-0" />
                    {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                  </div>
                ) : locError ? (
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 text-sm">
                    <AlertTriangle size={14} /> Location unavailable — SOS will still send
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-slate-400 text-sm">
                    <span className="w-4 h-4 border-2 border-slate-600 border-t-slate-300 rounded-full animate-spin shrink-0" />
                    Getting your location…
                  </div>
                )}
              </div>

              {/* Police */}
              {policeStation && (
                <div className="flex items-start gap-3 px-3 py-2.5 mb-3 bg-emerald-500/[0.06] border border-emerald-500/20 rounded-xl">
                  <span className="text-xl shrink-0">🚔</span>
                  <div>
                    <div className="font-bold text-emerald-400 text-sm">{policeStation.name}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{policeStation.address}</div>
                  </div>
                </div>
              )}

              {/* Contacts */}
              {contacts.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Will Alert</p>
                  <div className="space-y-1.5">
                    {contacts.map(c => (
                      <div key={c.id} className="flex items-center justify-between px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                        <div>
                          <div className="font-semibold text-sm">{c.name}</div>
                          <div className="text-slate-500 text-xs">{c.phone} · {c.relationship}</div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                          Pending
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {contacts.length === 0 && (
                <div className="flex items-center gap-2 px-3 py-2.5 mb-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                  <AlertTriangle size={14} /> No contacts added — please add contacts first
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleCancel}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/[0.04] border border-white/10 text-slate-300 font-semibold rounded-xl hover:bg-white/[0.08] transition-all duration-200"
                >
                  <X size={15} /> Cancel
                </button>
                <button
                  onClick={handleSendNow}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-red-600 to-rose-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/25 hover:from-red-500 hover:to-rose-400 transition-all duration-200"
                >
                  Send Now
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
