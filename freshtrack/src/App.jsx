import React, { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Pantry from './pages/Pantry'
import Scan from './pages/Scan'
import Alerts from './pages/Alerts'
import RecipePage from './pages/RecipePage'
import RecipeDetail from './pages/RecipeDetail'

const STORAGE_KEY = 'ft_products'

export function useProducts() {
  const [products, setProducts] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
  })
  const save = (updated) => {
    setProducts(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }
  return [products, save]
}

export function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0)
  const exp = new Date(dateStr)
  return Math.ceil((exp - today) / 86400000)
}

export function getBadge(days) {
  if (days < 0) return ['gray', 'Utgånget']
  if (days === 0) return ['red', 'Idag']
  if (days <= 2) return ['red', days + ' dagar']
  if (days <= 7) return ['amber', days + ' dagar']
  return ['green', days + ' dagar']
}

export default function App() {
  const [products, saveProducts] = useProducts()
  const navigate = useNavigate()
  const location = useLocation()
  const [toast, setToast] = useState('')
  const [toastVisible, setToastVisible] = useState(false)

  const showToast = (msg) => {
    setToast(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2500)
  }

  const alertCount = products.filter(p => { const d = daysUntil(p.date); return d >= 0 && d <= 3 }).length
  const isHidden = location.pathname.startsWith('/recipes') || location.pathname.startsWith('/recipe/')

  const navItems = [
    { path: '/scan', label: 'Skanna', icon: <ScanIcon /> },
    { path: '/', label: 'Skafferi', icon: <PantryIcon /> },
    { path: '/alerts', label: 'Aviseringar', icon: <BellIcon />, badge: alertCount },
  ]

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', maxWidth:480, margin:'0 auto', position:'relative' }}>
      <div style={{ flex:1, overflow:'hidden', position:'relative' }}>
        <Routes>
          <Route path="/" element={<Pantry products={products} saveProducts={saveProducts} showToast={showToast} />} />
          <Route path="/scan" element={<Scan products={products} saveProducts={saveProducts} showToast={showToast} />} />
          <Route path="/alerts" element={<Alerts products={products} />} />
          <Route path="/recipes/:productId" element={<RecipePage products={products} />} />
          <Route path="/recipe/:mealId" element={<RecipeDetail />} />
        </Routes>
      </div>

      {!isHidden && (
        <nav style={{ background:'rgba(17,17,16,0.97)', backdropFilter:'blur(12px)', borderTop:'1px solid var(--border)', display:'flex', paddingBottom:'env(safe-area-inset-bottom)' }}>
          {navItems.map(item => (
            <button key={item.path} onClick={() => navigate(item.path)}
              style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4, background:'none', border:'none', color: location.pathname === item.path ? 'var(--green)' : 'var(--muted)', padding:'8px 0 6px', fontSize:11, letterSpacing:'0.3px', position:'relative', transition:'color 0.2s' }}>
              {item.icon}
              {item.badge > 0 && (
                <span style={{ position:'absolute', top:4, right:'calc(50% - 22px)', background:'var(--red)', color:'#fff', fontSize:9, fontWeight:600, borderRadius:99, padding:'1px 5px' }}>{item.badge}</span>
              )}
              {item.label}
            </button>
          ))}
        </nav>
      )}

      <div style={{ position:'fixed', top:20, left:'50%', transform:`translateX(-50%) translateY(${toastVisible?'0':'-80px'})`, background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:'11px 20px', fontSize:14, zIndex:300, transition:'transform 0.3s ease', whiteSpace:'nowrap', pointerEvents:'none' }}>
        {toast}
      </div>
    </div>
  )
}

function ScanIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><path d="M16 16h2v2h-2zM20 16v2M16 20h4M22 20v2M22 16v2"/><path d="M9 2v5M12 2v3M14 5v2M9 11h6M9 9v6M12 9h3"/></svg>
}
function PantryIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M8 4v5M16 4v5M9 14h6"/></svg>
}
function BellIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
}
