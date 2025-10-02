"use client"

import { usePathname } from 'next/navigation'

// Simple inline icon components (can be replaced with lucide/react-icons later)
const Icon = ({ name, className = 'w-4 h-4' }: { name: string; className?: string }) => {
    const common = `shrink-0 ${className}`
    switch (name) {
        case 'orders': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h10"/></svg>
        case 'loans': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h6M7 16h4"/></svg>
        case 'products': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3l8 4v5c0 5-3.5 9-8 9s-8-4-8-9V7l8-4z"/></svg>
        case 'categories': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><circle cx="6.5" cy="6.5" r="3.5"/><circle cx="17.5" cy="6.5" r="3.5"/><circle cx="6.5" cy="17.5" r="3.5"/><circle cx="17.5" cy="17.5" r="3.5"/></svg>
        case 'users': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M4 21v-1a7 7 0 0114 0v1"/></svg>
        case 'approvals': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
        case 'bitacora': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 4h9l5 5v11a1 1 0 01-1 1H5a1 1 0 01-1-1V5c0-.552.448-1 1-1z"/><path strokeLinecap="round" strokeLinejoin="round" d="M14 4v6h6"/></svg>
        case 'home': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 11l9-8 9 8"/><path strokeLinecap="round" strokeLinejoin="round" d="M5 10v10h14V10"/></svg>
        case 'penalties': return <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 2l12 12M7 13l3 3L4 22l-2-2 6-6zM14 6l4 4"/><path strokeLinecap="round" strokeLinejoin="round" d="M16 16h6v6h-6z"/></svg>
        default: return <span className={common}>•</span>
    }
}

const adminNavigation = [
    { url: '/admin/orders', text: 'Solicitudes', blank: false, icon: 'orders' },
    { url: '/admin/loans', text: 'Préstamos', blank: false, icon: 'loans' },
    { url: '/admin/products', text: 'Productos', blank: false, icon: 'products' },
    { url: '/admin/categories', text: 'Categorías', blank: false, icon: 'categories' },
    { url: '/admin/users', text: 'Usuarios', blank: false, icon: 'users' },
    { url: '/admin/approvals', text: 'Aprobaciones', blank: false, icon: 'approvals' },
    { url: '/admin/bitacora', text: 'Bitácora', blank: false, icon: 'bitacora' },
    { url: '/admin/penalties', text: 'Penalizaciones', blank: false, icon: 'penalties' },
    { url: '/home', text: 'Home', blank: true, icon: 'home' },
]

export default function AdminSidebar() {
    const pathname = usePathname()

    return (
        <aside className="relative flex flex-col h-full w-64 bg-gradient-to-b from-white to-amber-50/60 border-r border-slate-200/80 backdrop-blur supports-[backdrop-filter]:bg-white/70 shadow-sm">
            {/* Header */}
            <div className="flex items-center gap-2 px-5 h-14 border-b border-slate-200/70">
                <span className="font-semibold text-slate-700 text-sm tracking-wide select-none">Panel Admin</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-thumb-slate-300/60 scrollbar-track-transparent">
                <p className="uppercase text-[11px] font-semibold text-slate-500 px-2 mb-3 tracking-wider">Opciones</p>
                        <ul className="space-y-1">
                            {adminNavigation.map((item) => {
                                const active = pathname.startsWith(item.url)
                                return (
                                    <li key={item.url}>
                                <a
                                    href={item.url}
                                    aria-current={active ? 'page' : undefined}
                                    target={item.blank ? '_blank' : undefined}
                                    className={`group/nav relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1 transition-colors duration-200 ${active ? 'bg-amber-100 text-amber-700' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'}`}
                                >
                                    <span className={`inline-flex items-center justify-center text-amber-600 ${active ? 'text-amber-700' : ''} transition-transform duration-300 group-hover/nav:scale-110 group-hover/nav:rotate-3`}>
                                        <Icon name={item.icon} className="w-4 h-4" />
                                    </span>
                                    <span className="truncate tracking-wide relative">
                                        {item.text}
                                        {item.blank && <sup className="ml-1 text-[10px] text-slate-400">↗</sup>}
                                    </span>
                                    {/* Active accent bar */}
                                    {active && (
                                        <span className="absolute inset-y-1 left-0 w-1 rounded-r bg-gradient-to-b from-amber-400 to-amber-500 shadow-sm" aria-hidden />
                                    )}
                                    {/* Hover ripple / highlight */}
                                    <span className="pointer-events-none absolute inset-0 rounded-md scale-95 opacity-0 group-hover/nav:opacity-100 group-hover/nav:scale-100 transition-all duration-300 bg-amber-500/5" />
                                </a>
                            </li>
                        )
                    })}
                </ul>
            </nav>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-slate-200/70 text-[11px] text-slate-400">
                © {new Date().getFullYear()} Prestamos LSC UABC
            </div>

        </aside>
    )
}