import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const Logo = () => {
    return (
        <Link
            href="/home"
            aria-label="Ir al inicio - Prestamos LSC"
            className="flex items-center gap-3 p-2 md:p-3 hover:opacity-95 transition rounded"
        >
            <div className="relative h-9 w-9 md:h-12 md:w-12 lg:h-14 lg:w-14 flex-shrink-0">
                <Image fill priority alt="Prestamos LSC" src="/logo.png" style={{ objectFit: 'contain' }} />
            </div>

            {/* Brand text: visible on md+ screens to avoid visual clutter on small devices */}
            <div className="hidden md:flex flex-col leading-tight">
                <span className="text-sm md:text-base lg:text-lg font-extrabold text-slate-900">Préstamos LSC</span>
                <span className="text-xs md:text-sm text-slate-500 -mt-0.5">UABC</span>
            </div>
        </Link>
    )
}

export default Logo