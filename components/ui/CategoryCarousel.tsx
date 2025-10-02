"use client"

import { useEffect, useRef, useState } from 'react'
import CategoryCard from '@/components/ui/CategoryCard'

type Category = { id: number | string; name: string; slug?: string; image?: string | null }

export default function CategoryCarousel({ categories }: { categories: Category[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [index, setIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const resumeTimeoutRef = useRef<number | null>(null)
  const autoIntervalRef = useRef<number | null>(null)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    // Ensure first item is visible (center horizontally without causing vertical scroll)
    const first = node.children[0] as HTMLElement | undefined
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' } as ScrollIntoViewOptions)
  }, [])

  useEffect(() => {
    // manage autoplay interval; pause when isPaused is true
    if (autoIntervalRef.current) {
      window.clearInterval(autoIntervalRef.current)
      autoIntervalRef.current = null
    }
    if (!isPaused && categories.length > 1) {
      autoIntervalRef.current = window.setInterval(() => {
        setIndex(i => (i + 1) % Math.max(1, categories.length))
      }, 4000)
    }

    return () => {
      if (autoIntervalRef.current) {
        window.clearInterval(autoIntervalRef.current)
        autoIntervalRef.current = null
      }
    }
  }, [categories.length, isPaused])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const children = Array.from(node.children) as HTMLElement[]
    const target = children[index]
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' } as ScrollIntoViewOptions)
  }, [index])

  function prev() {
    setIndex(i => (i - 1 + categories.length) % categories.length)
    // pause briefly after manual interaction
    pauseTemporary()
  }

  function next() {
    setIndex(i => (i + 1) % categories.length)
    pauseTemporary()
  }

  function pauseTemporary(ms = 4000) {
    setIsPaused(true)
    if (resumeTimeoutRef.current) {
      window.clearTimeout(resumeTimeoutRef.current)
    }
    resumeTimeoutRef.current = window.setTimeout(() => {
      setIsPaused(false)
      resumeTimeoutRef.current = null
    }, ms)
  }

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="flex gap-4 overflow-x-auto no-scrollbar px-2 py-1 snap-x snap-mandatory touch-pan-x"
        role="list"
        aria-label="Categorías"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') prev()
          if (e.key === 'ArrowRight') next()
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          // resume after small delay to avoid accidental hover flicker
          if (resumeTimeoutRef.current) window.clearTimeout(resumeTimeoutRef.current)
          resumeTimeoutRef.current = window.setTimeout(() => { setIsPaused(false); resumeTimeoutRef.current = null }, 600)
        }}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        {categories.map((c) => (
          <div key={String(c.id)} role="listitem" className="snap-center flex-shrink-0 w-56 sm:w-64 lg:w-72">
            <div className="p-2">
              <CategoryCard category={c as any} />
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <button
        aria-label="Anterior"
        onClick={prev}
        className="absolute left-1 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur rounded-full p-1 shadow hover:bg-white"
      >
        <svg className="h-5 w-5 text-slate-700" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      <button
        aria-label="Siguiente"
        onClick={next}
        className="absolute right-1 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur rounded-full p-1 shadow hover:bg-white"
      >
        <svg className="h-5 w-5 text-slate-700" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>

      {/* Dots */}
      <div className="mt-2 flex items-center justify-center gap-2">
        {categories.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Ir a slide ${i + 1}`}
            className={`h-2 w-8 rounded-full ${i === index ? 'bg-amber-500' : 'bg-slate-200'}`}
          />
        ))}
      </div>
    </div>
  )
}
