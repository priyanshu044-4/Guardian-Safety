import { NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { Shield, Home, Users, User, LogOut } from 'lucide-react'

export default function Navbar({ session }) {
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  const initials = session?.user?.email?.[0]?.toUpperCase() || 'G'

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 bg-[#060d1a]/95 border-b border-white/[0.07] backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <Shield size={22} className="text-red-500" />
        <span className="text-lg font-extrabold bg-gradient-to-r from-red-500 to-rose-400 bg-clip-text text-transparent">
          Guardian Safety
        </span>
      </div>

      {/* Nav Links */}
      <div className="flex items-center gap-1">
        {[
          { to: '/', end: true, icon: <Home size={14} />, label: 'Dashboard' },
          { to: '/contacts', icon: <Users size={14} />, label: 'Contacts' },
          { to: '/profile', icon: <User size={14} />, label: 'Profile' },
        ].map(({ to, end, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'text-red-400 bg-red-500/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`
            }
          >
            {icon} {label}
          </NavLink>
        ))}
      </div>

      {/* User */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-500 to-rose-400 flex items-center justify-center font-bold text-sm text-white">
          {initials}
        </div>
        <button
          onClick={handleLogout}
          title="Logout"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 hover:text-red-400 hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut size={15} />
        </button>
      </div>
    </nav>
  )
}
