'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

// Debounce helper
function useDebounce(fn: (v: string) => void, delay: number) {
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)
    const cb = useCallback((value: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        timeoutRef.current = setTimeout(() => fn(value), delay)
    }, [fn, delay])
    useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }, [])
    return cb
}

const ProductSearch = () => {
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()
    const initial = params.get('search') ?? ''
    const [value, setValue] = useState(initial)

    const pushSearch = useCallback((val: string) => {
        const qp = new URLSearchParams(params.toString())
        if (val.trim()) qp.set('search', val.trim())
        else qp.delete('search')
        qp.delete('page') // reset pagination
        const qs = qp.toString()
        router.push(qs ? `${pathname}?${qs}` : pathname)
    }, [params, pathname, router])

    const debounced = useDebounce(pushSearch, 350)

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        setValue(val)
        debounced(val)
    }

    useEffect(() => {
        // Sync external changes (e.g., back/forward navigation)
        const current = params.get('search') ?? ''
        if (current !== value) setValue(current)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params])

    return (
        <div className='relative flex-1 min-w-[180px]'>
            <span className='pointer-events-none absolute inset-y-0 left-2 flex items-center text-slate-400'>
                <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z' /></svg>
            </span>
            <input
                type='text'
                value={value}
                onChange={onChange}
                placeholder='Buscar producto...'
                className='w-full rounded-md border border-slate-300 bg-white pl-8 pr-2 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500'
                aria-label='Buscar producto'
            />
            {value && (
                <button
                    type='button'
                    onClick={() => { setValue(''); pushSearch('') }}
                    className='absolute inset-y-0 right-1 flex items-center px-1 text-slate-400 hover:text-slate-600'
                    aria-label='Limpiar búsqueda'
                >
                    <svg className='w-4 h-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M18 6 6 18' /><path d='M6 6l12 12' /></svg>
                </button>
            )}
        </div>
    )
}

export default ProductSearch