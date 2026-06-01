import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function RecipePage({ products }) {
  const { productId } = useParams()
  const navigate = useNavigate()
  const product = products.find(p => p.id == productId)
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const ingredient = product ? product.name.split(' ')[0] : ''

  useEffect(() => {
    if (!ingredient) return
    setLoading(true)
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient)}`)
      .then(r => r.json())
      .then(d => { setMeals(d.meals || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [ingredient])

  return (
    <div style={{ height:'100%', overflowY:'auto', paddingBottom:40 }}>
      <div style={{ padding:'52px 20px 0' }}>
        <button onClick={() => navigate(-1)} style={{ background:'none', border:'none', color:'var(--muted)', fontSize:14, display:'flex', alignItems:'center', gap:6, padding:0, marginBottom:12 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          Tillbaka
        </button>
        <h1 style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:22 }}>Recept med {product?.name}</h1>
        <p style={{ fontSize:13, color:'var(--muted)', marginTop:4, marginBottom:16 }}>Ingrediens: {ingredient}</p>
      </div>

      {loading ? (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:40, gap:8, color:'var(--muted)', fontSize:14 }}>
          <div style={{ width:18, height:18, border:'2px solid var(--border)', borderTopColor:'var(--green)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/>
          Hämtar recept…
        </div>
      ) : meals.length === 0 ? (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'40px 32px', textAlign:'center', gap:12 }}>
          <p style={{ fontSize:14, color:'var(--muted)' }}>Inga recept hittades för <strong>{ingredient}</strong>.</p>
          <p style={{ fontSize:13, color:'var(--muted)', opacity:0.6 }}>Prova att söka med ett annat ord.</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, padding:'0 16px 16px' }}>
          {meals.slice(0,12).map(m => (
            <div key={m.idMeal} onClick={() => navigate(`/recipe/${m.idMeal}`)}
              style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden', cursor:'pointer', transition:'transform 0.15s' }}>
              <img src={m.strMealThumb} alt={m.strMeal} style={{ width:'100%', height:100, objectFit:'cover' }} loading="lazy" />
              <div style={{ padding:'10px 12px 12px' }}>
                <p style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:14, lineHeight:1.3, marginBottom:8 }}>{m.strMeal}</p>
                <span style={{ fontSize:11, color:'var(--green)', fontWeight:500 }}>Visa recept →</span>
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes spin { to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}
