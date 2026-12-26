import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50'

function CameraDialog({ onClose, onCapture, onCaptureBatch, maxPhotos, existingCount }) {
  const dialog = useRef(null)
  const video = useRef(null)
  const stream = useRef(null)
  const titleId = useId()
  const [facingMode, setFacingMode] = useState('environment')
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photos, setPhotos] = useState([])
  const [saving, setSaving] = useState(false)
  const active = useRef(false)
  const capturing = useRef(false)
  const capturedPhotos = useRef([])
  const batchMode = typeof onCaptureBatch === 'function'
  const remaining = Math.max(0, maxPhotos - existingCount)
  const full = batchMode && photos.length >= remaining

  useEffect(() => {
    active.current = true
    const element = dialog.current
    element.showModal()
    return () => {
      active.current = false
      capturedPhotos.current.forEach((item) => URL.revokeObjectURL(item.url))
      capturedPhotos.current = []
      element.close()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let cameraStream
    const stop = () => cameraStream?.getTracks().forEach((track) => track.stop())
    async function startCamera() {
      try {
        if (!window.isSecureContext) throw new Error('Open this site using HTTPS or localhost to access the camera.')
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser cannot access a camera. Please use Browse images instead.')
        cameraStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facingMode }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
        if (cancelled) { stop(); return }
        stream.current = cameraStream
        video.current.srcObject = cameraStream
        await video.current.play()
      } catch (err) {
        stop()
        if (cancelled) return
        const messages = {
          NotAllowedError: 'Camera access was denied. Allow camera access in your browser settings and try again.',
          NotFoundError: 'No camera was found. Connect a camera or browse for an image instead.',
          NotReadableError: 'The camera is busy or unavailable. Close other apps using it and try again.',
        }
        setError(messages[err.name] || err.message || 'Unable to open the camera. Please try again.')
      }
    }
    startCamera()
    return () => { cancelled = true; stop(); stream.current = null }
  }, [facingMode])

  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  function capture() {
    const source = video.current
    if (!ready || !source?.videoWidth || capturing.current || (batchMode && capturedPhotos.current.length >= remaining)) return
    capturing.current = true
    setSaving(true)
    setError('')
    try {
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 1920 / Math.max(source.videoWidth, source.videoHeight))
      canvas.width = Math.max(1, Math.round(source.videoWidth * scale))
      canvas.height = Math.max(1, Math.round(source.videoHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Unable to capture a photo in this browser.')
      context.drawImage(source, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => {
        if (!active.current) return
        capturing.current = false
        setSaving(false)
        if (!blob) { setError('Unable to capture this photo. Please try again.'); return }
        const file = new File([blob], `plantation-${Date.now()}-${crypto.randomUUID()}.jpg`, { type: 'image/jpeg' })
        const captured = { file, url: URL.createObjectURL(blob) }
        if (batchMode) {
          capturedPhotos.current = [...capturedPhotos.current, captured]
          setPhotos(capturedPhotos.current)
        } else {
          setPhoto(captured)
        }
      }, 'image/jpeg', 0.9)
    } catch (err) {
      capturing.current = false
      setSaving(false)
      setError(err.message || 'Unable to capture this photo. Please try again.')
    }
  }

  function removePhoto(index) {
    URL.revokeObjectURL(capturedPhotos.current[index].url)
    capturedPhotos.current = capturedPhotos.current.filter((_, itemIndex) => itemIndex !== index)
    setPhotos(capturedPhotos.current)
  }

  function switchCamera() {
    setReady(false)
    setError('')
    setFacingMode((previous) => previous === 'environment' ? 'user' : 'environment')
  }

  return createPortal(
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={onClose} onClose={(event) => { if (!event.currentTarget.open) onClose() }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border-0 bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-black/60">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-xl font-bold">Capture Picture</h2>
        <button type="button" onClick={onClose} className={buttonClass} aria-label="Close camera">×</button>
      </div>
      <p className="mb-4 text-sm text-slate-600">{batchMode ? 'Take photos of different tea leaves or areas. Remove a photo to replace it, then choose Use Photos to add them to your assessment.' : photo ? 'Review your photo before adding it.' : 'Point the camera at your tea leaves or plantation.'}</p>
      {batchMode && <p role="status" className="mb-3 text-sm font-bold text-emerald-800">{existingCount + photos.length} / {maxPhotos} photos{existingCount > 0 ? ` (${existingCount} already selected)` : ''}{full ? ' · Photo limit reached' : ''}</p>}
      <div className="overflow-hidden rounded-xl bg-slate-950">
        <video ref={video} autoPlay muted playsInline onCanPlay={() => setReady(true)} aria-label="Live camera preview" className={`max-h-[50dvh] w-full object-contain ${photo ? 'hidden' : ''}`} />
        {photo && <img src={photo.url} alt="Captured plantation photo" className="max-h-[50dvh] w-full object-contain" />}
      </div>
      {!ready && !error && <p role="status" className="mt-3 text-sm text-slate-600">Opening camera… Allow camera access when prompted.</p>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {batchMode && photos.length > 0 && <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Captured photos">
        {photos.map((item, index) => <div key={item.url} className="overflow-hidden rounded-lg border border-emerald-200">
          <img src={item.url} alt={`Captured photo ${index + 1}`} className="aspect-square w-full object-cover" />
          <button type="button" className="w-full bg-white px-1 py-2 text-xs font-semibold text-red-700" aria-label={`Remove captured photo ${index + 1}`} onClick={() => removePhoto(index)} disabled={saving}>Remove {index + 1}</button>
        </div>)}
      </div>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {photo ? <>
          <button type="button" className={buttonClass} onClick={() => setPhoto(null)}>Retake</button>
          <button type="button" className={buttonClass} onClick={() => { onClose(); onCapture(photo.file) }}>Use Photo</button>
        </> : <>
          <button type="button" className={buttonClass} onClick={switchCamera} disabled={!ready || saving}>Switch Camera</button>
          <button type="button" className={buttonClass} onClick={capture} disabled={!ready || saving || !!error || full}>{saving ? 'Capturing…' : full ? `${maxPhotos} photo limit reached` : 'Take Photo'}</button>
          {batchMode && <button type="button" className={buttonClass} disabled={photos.length === 0 || saving} onClick={() => { onCaptureBatch(photos.map((item) => item.file)); onClose() }}>{photos.length ? `Use ${photos.length} Photo${photos.length === 1 ? '' : 's'}` : 'Use Photos'}</button>}
        </>}
      </div>
    </dialog>, document.body,
  )
}

export default function CameraCapture({ onCapture, onCaptureBatch, maxPhotos = 5, existingCount = 0, disabled = false }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className={buttonClass} disabled={disabled || (typeof onCaptureBatch === 'function' && existingCount >= maxPhotos)} onClick={() => setOpen(true)}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 5 6 8H3v12h18V8h-3l-2-3Z" /><circle cx="12" cy="13" r="4" /></svg>
      Capture Picture
    </button>
    {open && <CameraDialog onClose={() => setOpen(false)} onCapture={onCapture} onCaptureBatch={onCaptureBatch} maxPhotos={maxPhotos} existingCount={existingCount} />}
  </>
}
