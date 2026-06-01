import React from 'react'
import { useNavigate } from 'react-router-dom'
import { daysUntil } from '../App'

export default function Alerts({ products }) {
  const navigate = useNavigate()
  const expiring = products.filter(p => { const d = daysUntil(p.date); return d >= 0 && d <= 3 }).sort((a,b) => daysUntil(a.date) - daysUntil(b.date))

  return (
    <div style={{ height:'100%', overflowY:'auto', paddingBottom:80 }}>
      <div style={{ padding:'52px 20px 16px', background:'var(--bg)', position:'sticky', top:0, zIndex:10, borderBottom:'1px solid var(--border)' }}>
        <h1 style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:28, fontWeight:600 }}>Aviseringar</h1>
        <p style={{ fontSize:13, color:'var(--muted)', marginTop:2 }}>Varor som snart går ut</p>
      </div>

      {expiring.length === 0 ? (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 32px', textAlign:'center', gap:16 }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.2" opacity="0.3"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <h3 style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:18, color:'var(--muted)' }}>Inga akuta varor</h3>
          <p style={{ fontSize:13, color:'var(--muted)', opacity:0.6 }}>Varor som går ut inom 3 dagar visas här</p>
        </div>
      ) : (
        <div style={{ margin:16, background:'var(--red-dim)', border:'1px solid rgba(224,82,82,0.2)', borderRadius:14, padding:16 }}>
          <h3 style={{ fontSize:14, fontWeight:600, color:'var(--red)', marginBottom:8 }}>⚠️ Går ut snart ({expiring.length} vara{expiring.length > 1 ? 'r' : ''})</h3>
          {expiring.map((p, i) => {
            const days = daysUntil(p.date)
            return (
              <div key={p.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderTop: i > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                <div>
                  <p style={{ fontSize:14, fontWeight:500 }}>{p.name}</p>
                  <p style={{ fontSize:11, color:'var(--red)', marginTop:2 }}>{days === 0 ? 'Går ut idag' : days + ' dag' + (days > 1 ? 'ar kvar' : ' kvar')}</p>
                </div>
                <button onClick={() => navigate(`/recipes/${p.id}`)}
                  style={{ background:'var(--red-dim)', border:'1px solid rgba(224,82,82,0.2)', color:'var(--red)', borderRadius:99, padding:'6px 14px', fontSize:12, fontWeight:500 }}>
                  Recept →
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
