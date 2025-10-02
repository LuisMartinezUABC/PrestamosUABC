 'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { orderChannel } from '@/src/utils/orderChannel'

// Simple synthesized chime without external audio files
let _audioCtx: AudioContext | null = null
function playNotify() {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    _audioCtx = _audioCtx ?? new Ctx()
  if (!_audioCtx) return
  const ctx = _audioCtx
  if (ctx.state === 'suspended') ctx.resume()

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    // Small two-tone chime
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(880, now)
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.15)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)

  osc.connect(gain)
  gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.36)
  } catch {
    // ignore audio errors
  }
}

const NewOrdersFab = () => {
  const [hasNew, setHasNew] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const onMessage = (msg: MessageEvent) => {
      if (msg.data === 'update-orders' || msg.data === 'update-order') {
        setHasNew(true)
        playNotify()
      }
    }
    orderChannel.addEventListener('message', onMessage)
    return () => {
      orderChannel.removeEventListener('message', onMessage)
      // Do NOT close the shared channel here
    }
  }, [])

  // If we are already on the orders page, hide and clear the flag
  useEffect(() => {
    if (pathname?.startsWith('/admin/orders')) {
      setHasNew(false)
    }
  }, [pathname])

  if (!hasNew) return null

  return (
    <button
      type="button"
      onClick={() => {
        setHasNew(false)
        router.push('/admin/orders')
      }}
      aria-label="Ver nuevas solicitudes"
      title="Ver nuevas solicitudes"
      className="fixed right-4 bottom-4 md:right-6 md:bottom-6 z-50 rounded-full bg-amber-500 hover:bg-amber-600 text-white shadow-lg px-4 py-3 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-amber-500 ring-4 ring-amber-300 ring-offset-2 animate-pulse"
    >
      <span className="inline-block w-2 h-2 rounded-full bg-white" />
      <span className="font-semibold">Nuevas solicitudes</span>
    </button>
  )
}

export default NewOrdersFab
