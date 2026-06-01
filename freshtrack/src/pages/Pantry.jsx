import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { daysUntil, getBadge } from '../App'

const badgeStyle = {
  green: { background: 'var(--green-dim)', color: 'var(--green)' },
  amber: { background: 'var(--amber-dim)', color: 'var(--amber)' },
  red: { background: 'var(--red-dim)', color: 'var(--red)' },
  gray: { background: 'rgba(255,255,255,0.06)', color: 'var(--muted)' },
}

export default function Pantry({ products, saveProducts, showToast }) {
  const navigate = useNavigate()
  const sorted = [...products].sort((a, b) => daysUntil(a.date) - daysUntil(b.date))

  const deleteProduct = (id, name) => {
    saveProducts(products.filter(p => p.id !== id))
    showToast('🗑 ' + name + ' borttagen')
  }

  return (
    <div style={{ height:'100%', overflowY:'auto', paddingBottom:80 }}>
      <div style={{ padding:'52px 20px 16px', background:'var(--bg)', position:'sticky', top:0, zIndex:10, borderBottom:'1px solid var(--border)' }}>
        <h1 style={{ fontFamily:'Fraunces, serif', fontStyle:'italic', fontSize:28, fontWeight:600, letterSpacing:'-0.5px' }}>FreshTrack</h1>
        <p style={{ fontSize:13, color:'var(--muted)', marginTop:2 }}>Ditt digitala skafferi · {products.length} vara{products.length !== 1 ? 'r' : ''}</p>
      </div>

      {products.length === 0 ? (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 32px', textAlign:'center', gap:16 }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.2" opacity="0.3"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M8 4v5M16 4v5M9 14h6"/></svg>
          <h3 style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:18, color:'var(--muted)' }}>Skafferiet är tomt</h3>
          <p style={{ fontSize:13, color:'var(--muted)', opacity:0.6 }}>Skanna din första produkt för att komma igång</p>
          <button onClick={() => navigate('/scan')} style={{ background:'var(--green)', color:'#fff', border:'none', borderRadius:99, padding:'12px 28px', fontSize:14, fontWeight:600, marginTop:8 }}>+ Skanna produkt</button>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, padding:16 }}>
          {sorted.map(p => {
            const days = daysUntil(p.date)
            const [cls, label] = getBadge(days)
            return (
              <div key={p.id} onClick={() => navigate(`/recipes/${p.id}`)}
                style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:16, overflow:'hidden', cursor:'pointer', position:'relative', transition:'transform 0.15s', active:{transform:'scale(0.97)'} }}>
                {p.image
                  ? <img src={p.image} alt={p.name} style={{ width:'100%', height:90, objectFit:'contain', background:'var(--bg3)', padding:12 }} onError={e => e.target.style.display='none'} />
                  : <div style={{ width:'100%', height:90, background:'var(--bg3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.5" opacity="0.3"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M9 14h6"/></svg>
                    </div>
                }
                <div style={{ padding:'10px 12px 12px' }}>
                  <p style={{ fontSize:13, fontWeight:500, lineHeight:1.3, marginBottom:6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{p.name}</p>
                  <span style={{ display:'inline-flex', alignItems:'center', fontSize:11, fontWeight:500, borderRadius:99, padding:'3px 8px', animation: cls==='red'?'pulse 1.5s infinite':undefined, ...badgeStyle[cls] }}>{label}</span>
                </div>
                <button onClick={e => { e.stopPropagation(); deleteProduct(p.id, p.name) }}
                  style={{ position:'absolute', top:8, right:8, background:'rgba(0,0,0,0.55)', border:'none', borderRadius:'50%', width:26, height:26, display:'flex', alignItems:'center', justifyContent:'center', opacity:0 }}
                  onMouseEnter={e => e.currentTarget.style.opacity=1}
                  onMouseLeave={e => e.currentTarget.style.opacity=0}
                  onTouchStart={e => e.currentTarget.style.opacity=1}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
                </button>
              </div>
            )
          })}
        </div>
      )}

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  )
}
