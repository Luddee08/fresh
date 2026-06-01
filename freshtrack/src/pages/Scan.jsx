import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowserMultiFormatReader } from '@zxing/browser'

export default function Scan({ products, saveProducts, showToast }) {
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const readerRef = useRef(null)
  const [scanning, setScanning] = useState(true)
  const [modal, setModal] = useState(false)
  const [pending, setPending] = useState(null)
  const [productName, setProductName] = useState('')
  const [productDate, setProductDate] = useState('')
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [cameraError, setCameraError] = useState(false)
  const scannedRef = useRef(false)

  useEffect(() => {
    startScanner()
    return () => stopScanner()
  }, [])

  async function startScanner() {
    scannedRef.current = false
    setCameraError(false)
    try {
      const codeReader = new BrowserMultiFormatReader()
      readerRef.current = codeReader
      await codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
        if (result && !scannedRef.current) {
          scannedRef.current = true
          stopScanner()
          handleBarcode(result.getText())
        }
      })
    } catch (e) {
      setCameraError(true)
    }
  }

  function stopScanner() {
    if (readerRef.current) {
      try { BrowserMultiFormatReader.releaseAllStreams() } catch {}
      readerRef.current = null
    }
  }

  async function handleBarcode(barcode) {
    showToast('Streckkod hittad! Söker…')
    setLoadingProduct(true)
    let name = '', image = ''
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`)
      const data = await res.json()
      if (data.status === 1) {
        name = data.product.product_name || data.product.product_name_sv || ''
        image = data.product.image_front_small_url || data.product.image_url || ''
      }
    } catch {}
    setLoadingProduct(false)
    openModal({ barcode, name, image })
  }

  function openModal(p) {
    setPending(p)
    setProductName(p.name || '')
    setProductDate('')
    setModal(true)
    setScanning(false)
  }

  function closeModal() {
    setModal(false)
    setPending(null)
    setScanning(true)
    scannedRef.current = false
    startScanner()
  }

  function saveProduct() {
    if (!productName.trim()) { showToast('Ange ett produktnamn'); return }
    if (!productDate) { showToast('Ange ett datum'); return }
    const product = { id: Date.now(), name: productName.trim(), date: productDate, image: pending?.image || '', barcode: pending?.barcode || '' }
    saveProducts([product, ...products])
    setModal(false)
    showToast('✓ ' + product.name + ' sparad!')
    navigate('/')
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div style={{ height:'100%', overflowY:'auto', background:'var(--bg)' }}>
      {/* Camera */}
      <div style={{ width:'100%', background:'#000', position:'relative', minHeight:260 }}>
        {cameraError ? (
          <div style={{ minHeight:260, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12, padding:24 }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            <p style={{ fontSize:13, color:'var(--muted)', textAlign:'center' }}>Kameraåtkomst krävs.<br/>Se till att sidan körs via HTTPS och tillåt kamera.</p>
          </div>
        ) : (
          <>
            <video ref={videoRef} style={{ width:'100%', display:'block', maxHeight:320, objectFit:'cover' }} />
            {/* Scan frame overlay */}
            <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
              <div style={{ width:240, height:150, position:'relative' }}>
                {/* Corners */}
                {[{top:0,left:0,borderWidth:'3px 0 0 3px'},{top:0,right:0,borderWidth:'3px 3px 0 0'},{bottom:0,left:0,borderWidth:'0 0 3px 3px'},{bottom:0,right:0,borderWidth:'0 3px 3px 0'}].map((s,i)=>(
                  <span key={i} style={{ position:'absolute', width:32, height:32, borderStyle:'solid', borderColor:'var(--green)', borderRadius:4, ...s }}/>
                ))}
                {/* Scan line */}
                <div style={{ position:'absolute', left:'5%', right:'5%', height:2, background:'linear-gradient(90deg, transparent, var(--green), transparent)', animation:'scanline 2s ease-in-out infinite', top:'10%' }}/>
              </div>
            </div>
            {loadingProduct && (
              <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', gap:10, color:'#fff', fontSize:14 }}>
                <div style={{ width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'var(--green)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }}/>
                Hämtar produkt…
              </div>
            )}
          </>
        )}
      </div>

      <div style={{ padding:20, textAlign:'center' }}>
        <p style={{ fontSize:14, color:'var(--muted)', marginBottom:16 }}>Håll streckkoden inom ramen</p>
        <button onClick={() => openModal({ barcode:'', name:'', image:'' })}
          style={{ background:'none', border:'1px solid var(--border)', color:'var(--muted)', padding:'10px 24px', borderRadius:99, fontSize:13 }}>
          + Lägg till manuellt
        </button>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:200, display:'flex', alignItems:'flex-end', justifyContent:'center' }}>
          <div style={{ background:'var(--bg2)', borderRadius:'20px 20px 0 0', width:'100%', maxWidth:480, padding:'28px 24px 40px', borderTop:'1px solid var(--border)', animation:'slideUp 0.3s ease' }}>
            <h2 style={{ fontFamily:'Fraunces,serif', fontStyle:'italic', fontSize:20, marginBottom:20 }}>Lägg till vara</h2>

            {pending?.image && (
              <div style={{ display:'flex', alignItems:'center', gap:12, background:'var(--bg3)', borderRadius:12, padding:12, marginBottom:20 }}>
                <img src={pending.image} alt="" style={{ width:48, height:48, objectFit:'contain' }} onError={e => e.target.style.display='none'} />
                <p style={{ fontSize:14, fontWeight:500 }}>{pending.name || 'Okänd produkt'}</p>
              </div>
            )}

            <label style={{ fontSize:12, color:'var(--muted)', letterSpacing:'0.5px', textTransform:'uppercase', display:'block', marginBottom:6 }}>Produktnamn</label>
            <input value={productName} onChange={e => setProductName(e.target.value)} placeholder="ex. Mjölk 3%"
              style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:10, padding:'12px 14px', color:'var(--text)', fontSize:15, marginBottom:16, outline:'none' }} />

            <label style={{ fontSize:12, color:'var(--muted)', letterSpacing:'0.5px', textTransform:'uppercase', display:'block', marginBottom:6 }}>Bäst före</label>
            <input type="date" value={productDate} min={today} onChange={e => setProductDate(e.target.value)}
              style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:10, padding:'12px 14px', color:'var(--text)', fontSize:15, marginBottom:20, outline:'none', colorScheme:'dark' }} />

            <button onClick={saveProduct} style={{ width:'100%', background:'var(--green)', color:'#fff', border:'none', borderRadius:12, padding:15, fontSize:15, fontWeight:600 }}>Spara vara</button>
            <button onClick={closeModal} style={{ width:'100%', background:'none', border:'1px solid var(--border)', color:'var(--muted)', borderRadius:12, padding:13, fontSize:14, marginTop:10 }}>Avbryt</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scanline { 0%,100%{top:10%} 50%{top:84%} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
      `}</style>
    </div>
  )
}
