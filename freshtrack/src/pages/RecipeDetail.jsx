import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function RecipeDetail() {
  const { mealId } = useParams()
  const navigate = useNavigate()
  const [meal, setMeal] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`)
      .then(r => r.json())
      .then(d => { setMeal(d.meals?.[0] || null); setLoading(false) })
      .catch(() => setLoading(false))
  }, [mealId])

  const ingredients = meal ? Array.from({ length: 20 }, (_, i) => ({
    name: meal[`strIngredient${i+1}`],
    measure: meal[`strMeasure${i+1}`]
  })).filter(x => x.name?.trim()) : []

  return (
    <div style={{ height:'100%', overflowY:'auto', paddingBottom:40 }}>
      {loading ? (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', gap:8, color:'var(--muted)', fontSize:14 }}>
          <div style={{ width:18, height:18, border:'2px solid var(--border)', borderTopColor:'var(--green)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/>
          Laddar recept…
        </div>
      ) : !meal ? (
        <div style={{ padding:40, textAlign:'center', color:'var(--muted)' }}>Kunde inte ladda recept.</div>
      ) : (
        <>
          <img src={meal.strMealThumb} alt={meal.strMeal} style={{ width:'100%', height:220, objectFit:'cover' }} />
          <div style={{ padding:20 }}>
            <button onClick={() => navigate(-1)} style={{ background:'none', border:'none', color:'var(--muted)', fontSize:14, display:'flex', alignItems:'center', gap:6, padding:0, marginBottom:16 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
              Tillbaka
            </button>
            <h2 style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:24, marginBottom:6 }}>{meal.strMeal}</h2>
            <p style={{ fontSize:12, color:'var(--muted)', marginBottom:20 }}>{meal.strCategory}{meal.strArea ? ' · ' + meal.strArea : ''}</p>

            <p style={{ fontSize:11, textTransform:'uppercase', letterSpacing:'1px', color:'var(--muted)', marginBottom:10 }}>Ingredienser</p>
            <ul style={{ listStyle:'none', marginBottom:24 }}>
              {ingredients.map((x, i) => (
                <li key={i} style={{ fontSize:14, padding:'7px 0', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between' }}>
                  {x.name}
                  <span style={{ color:'var(--muted)', fontSize:13 }}>{x.measure}</span>
                </li>
              ))}
            </ul>

            <p style={{ fontSize:11, textTransform:'uppercase', letterSpacing:'1px', color:'var(--muted)', marginBottom:10 }}>Instruktioner</p>
            <p style={{ fontSize:14, lineHeight:1.8, color:'rgba(240,237,230,0.85)', marginBottom:20 }}>{meal.strInstructions}</p>

            {meal.strYoutube && (
              <a href={meal.strYoutube} target="_blank" rel="noreferrer"
                style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(255,0,0,0.12)', color:'#ff4444', border:'1px solid rgba(255,0,0,0.2)', borderRadius:10, padding:'12px 16px', textDecoration:'none', fontSize:14, fontWeight:500 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.54C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon fill="#111" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>
                Se recept på YouTube
              </a>
            )}
          </div>
        </>
      )}
      <style>{`@keyframes spin { to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}
