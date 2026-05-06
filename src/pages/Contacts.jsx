import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { Plus, Pencil, Trash2, Phone, Heart } from 'lucide-react'

const RELATIONSHIPS = ['Mother', 'Father', 'Sister', 'Brother', 'Friend', 'Spouse', 'Partner', 'Colleague', 'Guardian', 'Other']

const AVATAR_GRADIENTS = [
  'from-blue-500 to-indigo-500',
  'from-emerald-500 to-cyan-500',
  'from-amber-500 to-orange-500',
  'from-pink-500 to-purple-500',
  'from-red-500 to-rose-500',
]

function ContactForm({ initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name || '')
  const [phone, setPhone] = useState(initial?.phone || '')
  const [relationship, setRelationship] = useState(initial?.relationship || 'Friend')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    await onSave({ name, phone, relationship })
    setLoading(false)
  }

  const inputClass = 'w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200'

  return (
    <div className="bg-[#0d1829] border border-red-500/40 rounded-2xl p-5 mb-5"
      style={{ boxShadow: '0 0 20px rgba(255,34,68,0.1)' }}>
      <h3 className="font-bold text-base mb-4">{initial ? '✏️ Edit Contact' : '➕ Add Emergency Contact'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Full Name</label>
            <input className={inputClass} placeholder="Contact's name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Phone Number</label>
            <input className={inputClass} type="tel" placeholder="+91 XXXXX XXXXX" value={phone} onChange={e => setPhone(e.target.value)} required />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Relationship</label>
          <select className={inputClass} value={relationship} onChange={e => setRelationship(e.target.value)}>
            {RELATIONSHIPS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 hover:from-red-500 hover:to-rose-400 transition-all duration-200 disabled:opacity-50">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : initial ? 'Save Changes' : 'Add Contact'}
          </button>
          <button type="button" onClick={onCancel}
            className="px-5 py-2.5 bg-white/[0.04] border border-white/[0.08] text-slate-300 font-semibold rounded-xl hover:bg-white/[0.08] transition-all duration-200">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default function Contacts({ session }) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editContact, setEditContact] = useState(null)
  const [toast, setToast] = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function fetchContacts() {
    const { data } = await supabase.from('contacts').select('*').eq('user_id', session.user.id).order('created_at')
    setContacts(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchContacts() }, [session])

  async function handleSave(fields) {
    if (editContact) {
      const { error } = await supabase.from('contacts').update(fields).eq('id', editContact.id)
      if (!error) { showToast('Contact updated!'); setEditContact(null) }
      else showToast(error.message, 'error')
    } else {
      const { error } = await supabase.from('contacts').insert({ ...fields, user_id: session.user.id, created_at: new Date().toISOString() })
      if (!error) { showToast('Contact added!'); setShowForm(false) }
      else showToast(error.message, 'error')
    }
    fetchContacts()
  }

  async function handleDelete(id) {
    if (!confirm('Remove this emergency contact?')) return
    await supabase.from('contacts').delete().eq('id', id)
    showToast('Contact removed')
    fetchContacts()
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">Emergency Contacts</h1>
          <p className="text-slate-400 text-sm mt-1">People who get alerted when you press SOS</p>
        </div>
        {!showForm && !editContact && (
          <button id="add-contact-btn" onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 hover:from-red-500 hover:to-rose-400 transition-all duration-200 text-sm">
            <Plus size={15} /> Add Contact
          </button>
        )}
      </div>

      {showForm && <ContactForm onSave={handleSave} onCancel={() => setShowForm(false)} />}
      {editContact && <ContactForm initial={editContact} onSave={handleSave} onCancel={() => setEditContact(null)} />}

      {loading ? (
        <div className="flex justify-center py-16">
          <span className="w-10 h-10 border-2 border-white/10 border-t-red-500 rounded-full animate-spin" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <Heart size={44} className="mx-auto mb-4 opacity-40" />
          <p className="text-sm">No emergency contacts yet.<br />Add your family members and trusted friends.</p>
          <button onClick={() => setShowForm(true)}
            className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-500 text-white font-bold rounded-xl mx-auto hover:from-red-500 hover:to-rose-400 transition-all duration-200">
            <Plus size={15} /> Add Your First Contact
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((c, i) => (
            <div key={c.id} className="flex items-center gap-4 p-4 bg-white/[0.03] border border-white/[0.07] rounded-2xl hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-200">
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]} flex items-center justify-center font-bold text-lg text-white shrink-0`}>
                {c.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold">{c.name}</div>
                <div className="flex items-center gap-1 text-slate-400 text-xs mt-0.5">
                  <Phone size={10} /> {c.phone}
                </div>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {c.relationship}
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => { setEditContact(c); setShowForm(false) }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/[0.06] transition-all duration-200">
                  <Pencil size={13} />
                </button>
                <button onClick={() => handleDelete(c.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 hover:text-red-400 hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-200">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {/* Add more */}
          <button onClick={() => setShowForm(true)}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-white/[0.08] text-slate-500 font-semibold hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/[0.04] transition-all duration-200">
            <Plus size={18} /> Add Another Contact
          </button>
        </div>
      )}

      {/* Toast */}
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
