'use client'

import { useStore } from "@/src/store/store"
import { useRef } from 'react'
import { Product } from "@prisma/client"

interface ButtonProps {
    product: Product
}

const AddToOrderButton = ({ product }: ButtonProps) => {
    const addToCart = useStore(state => state.addToCart)
    const disabled = (product.stock ?? 0) < 1
    const btnRef = useRef<HTMLButtonElement>(null)

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (disabled) return
        const btn = btnRef.current
        if (btn) {
            const rect = btn.getBoundingClientRect()
            const x = e.clientX - rect.left
            const y = e.clientY - rect.top
            const ripple = document.createElement('span')
            ripple.className = 'ripple-effect'
            ripple.style.left = x + 'px'
            ripple.style.top = y + 'px'
            btn.appendChild(ripple)
            setTimeout(() => ripple.remove(), 600)
        }
        addToCart(product)
    }

    return (
        <button
            ref={btnRef}
            type="button"
            onClick={handleClick}
            disabled={disabled}
            aria-disabled={disabled}
            className={`relative overflow-hidden text-sm font-medium rounded-md p-2 leading-none focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-colors ${disabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white'}`}
        >
            {disabled ? 'Sin stock' : 'Agregar'}
            <style jsx>{`
                .ripple-effect {
                    position: absolute;
                    width: 0.5rem;
                    height: 0.5rem;
                    background: radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.3) 40%, rgba(255,255,255,0) 70%);
                    pointer-events: none;
                    transform: translate(-50%, -50%);
                    border-radius: 9999px;
                    animation: ripple-expand 0.6s ease-out forwards;
                    mix-blend-mode: screen;
                }
                @keyframes ripple-expand {
                    0% { opacity: .9; transform: translate(-50%, -50%) scale(0.2); }
                    60% { opacity: .4; }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(8); }
                }
            `}</style>
        </button>
    )
}

export default AddToOrderButton