import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50'

function CameraDialog({ onClose, onCapture }) {
  const dialog = useRef(null)
  const video = useRef(null)
  const stream = useRef(null)
  const titleId = useId()
  const [facingMode, setFacingMode] = useState('environment')
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const active = useRef(false)

  useEffect(() => {
    active.current = true
    const element = dialog.current
    element.showModal()
    return () => {
      active.current = false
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
    if (!ready || !source?.videoWidth || saving) return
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
        setSaving(false)
        if (!blob) { setError('Unable to capture this photo. Please try again.'); return }
        const file = new File([blob], `plantation-${Date.now()}.jpg`, { type: 'image/jpeg' })
        setPhoto({ file, url: URL.createObjectURL(blob) })
      }, 'image/jpeg', 0.9)
    } catch (err) {
      setSaving(false)
      setError(err.message || 'Unable to capture this photo. Please try again.')
    }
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
      <p className="mb-4 text-sm text-slate-600">{photo ? 'Review your photo before adding it.' : 'Point the camera at your tea leaves or plantation.'}</p>
      <div className="overflow-hidden rounded-xl bg-slate-950">
        <video ref={video} autoPlay muted playsInline onCanPlay={() => setReady(true)} aria-label="Live camera preview" className={`max-h-[50dvh] w-full object-contain ${photo ? 'hidden' : ''}`} />
        {photo && <img src={photo.url} alt="Captured plantation photo" className="max-h-[50dvh] w-full object-contain" />}
      </div>
      {!ready && !error && <p role="status" className="mt-3 text-sm text-slate-600">Opening camera… Allow camera access when prompted.</p>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {photo ? <>
          <button type="button" className={buttonClass} onClick={() => setPhoto(null)}>Retake</button>
          <button type="button" className={buttonClass} onClick={() => { onClose(); onCapture(photo.file) }}>Use Photo</button>
        </> : <>
          <button type="button" className={buttonClass} onClick={switchCamera} disabled={!ready || saving}>Switch Camera</button>
          <button type="button" className={buttonClass} onClick={capture} disabled={!ready || saving || !!error}>{saving ? 'Capturing…' : 'Take Photo'}</button>
        </>}
      </div>
    </dialog>, document.body,
  )
}

export default function CameraCapture({ onCapture, disabled = false }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className={buttonClass} disabled={disabled} onClick={() => setOpen(true)}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 5 6 8H3v12h18V8h-3l-2-3Z" /><circle cx="12" cy="13" r="4" /></svg>
      Capture Picture
    </button>
    {open && <CameraDialog onClose={() => setOpen(false)} onCapture={onCapture} />}
  </>
}
