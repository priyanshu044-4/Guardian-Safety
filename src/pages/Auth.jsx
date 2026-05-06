import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { Shield, Lock, Mail, User, Eye, EyeOff } from 'lucide-react'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function friendlyError(msg = '') {
    if (msg.toLowerCase().includes('rate limit'))
      return 'Too many attempts. Please wait a few minutes and try again.'
    if (msg.toLowerCase().includes('invalid login') || msg.toLowerCase().includes('invalid credentials'))
      return 'Incorrect email or password. Please try again.'
    if (msg.toLowerCase().includes('already registered') || msg.toLowerCase().includes('already exists'))
      return 'This email is already registered. Please sign in instead.'
    if (msg.toLowerCase().includes('email not confirmed'))
      return 'Please check your inbox and confirm your email before signing in.'
    if (msg.toLowerCase().includes('password'))
      return 'Password must be at least 6 characters.'
    return msg
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (isLogin) {
      // ── SIGN IN ──────────────────────────────────────
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(friendlyError(error.message))
      } else if (data.user) {
        // Ensure profile row exists (in case trigger missed it)
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: '',
          phone: '',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id', ignoreDuplicates: true })
      }
    } else {
      // ── SIGN UP ──────────────────────────────────────
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName }, // stored in auth.users.raw_user_meta_data
        },
      })

      if (error) {
        setError(friendlyError(error.message))
      } else if (data.user && !data.session) {
        // Email confirmation required (Supabase dashboard setting)
        setMessage('✅ Account created! Check your email for a confirmation link, then sign in.')
        setIsLogin(true)
      } else if (data.user && data.session) {
        // Auto-confirmed — create profile row immediately
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName,
          phone: '',
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id', ignoreDuplicates: false })
      }
    }

    setLoading(false)
  }

  const inputBase =
    'w-full bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm placeholder-slate-600 ' +
    'focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200'

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          'radial-gradient(ellipse at 20% 50%, rgba(255,34,68,0.07) 0%, transparent 60%), ' +
          'radial-gradient(ellipse at 80% 20%, rgba(61,139,255,0.05) 0%, transparent 60%), #060d1a',
      }}
    >
      <div className="w-full max-w-md bg-[#0d1829] border border-white/[0.08] rounded-2xl p-8 shadow-2xl">

        {/* ── Logo ── */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <Shield size={36} className="text-red-500" />
            </div>
          </div>
          <h1 className="text-2xl font-extrabold">
            <span className="bg-gradient-to-r from-red-500 to-rose-400 bg-clip-text text-transparent">
              Guardian
            </span>{' '}
            Safety
          </h1>
          <p className="text-slate-500 text-sm mt-1">Your personal safety shield — always ready</p>
        </div>

        {/* ── Tab Switch ── */}
        <div className="flex mb-6 p-1 bg-white/[0.04] rounded-xl border border-white/[0.06]">
          {['Sign In', 'Sign Up'].map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => { setIsLogin(i === 0); setError(''); setMessage('') }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                (i === 0) === isLogin
                  ? 'bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-lg shadow-red-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Error / Success ── */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/40 rounded-xl text-red-400 text-sm flex items-start gap-2">
            <span className="shrink-0 mt-0.5">⚠️</span> {error}
          </div>
        )}
        {message && (
          <div className="mb-4 px-4 py-3 bg-emerald-500/10 border border-emerald-500/40 rounded-xl text-emerald-400 text-sm">
            {message}
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name — signup only */}
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
                <input
                  className={`${inputBase} pl-10 pr-4 py-2.5`}
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
              <input
                className={`${inputBase} pl-10 pr-4 py-2.5`}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
              <input
                className={`${inputBase} pl-10 pr-10 py-2.5`}
                type={showPass ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
              >
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-1 bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-bold rounded-xl shadow-lg shadow-red-500/25 hover:shadow-red-500/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading
              ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : isLogin ? '🔓 Sign In' : '🚀 Create Account'}
          </button>
        </form>

        {/* ── Footer hint ── */}
        <p className="text-center text-xs text-slate-600 mt-6">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setIsLogin(v => !v); setError(''); setMessage('') }}
            className="text-red-400 font-semibold hover:text-red-300 transition-colors"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  )
}
