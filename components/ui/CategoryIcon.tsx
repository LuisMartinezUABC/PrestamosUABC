'use client'
import { Category } from '@prisma/client'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { getImagePath } from '@/src/utils'


interface Props {
    category: Category
}

const CategoryIcon = ({ category }: Props) => {

    const urlParams = useParams<{ category: string }>()
    const isActive = urlParams.category === category.slug
    const itemRef = useRef<HTMLAnchorElement>(null)

    
    useEffect(() => {
        if (!isActive) return
        const el = itemRef.current
        const container = document.getElementById('order-sidebar') as HTMLElement | null
        if (!el || !container) return

        // Check visibility inside the sidebar scroll container
        const itemTop = el.offsetTop
        const itemBottom = itemTop + el.clientHeight
        const viewTop = container.scrollTop
        const viewBottom = viewTop + container.clientHeight
        const isInView = itemTop >= viewTop && itemBottom <= viewBottom

        if (!isInView) {
            // Center the active item within the container when scrolling
            const targetTop = itemTop - Math.max(0, (container.clientHeight - el.clientHeight) / 2)
            container.scrollTo({ top: targetTop, behavior: 'smooth' })
        }
    }, [isActive])
    return (
        <Link
            ref={itemRef}
            href={`/order/${category.slug}`}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-4 w-full border-t border-gray-200 p-3 last-of-type:border-b hover:bg-yellow-50 duration-150 transition-all ${isActive ? 'bg-amber-200 hover:bg-amber-200 shadow-sm' : ''}`}
        >
            <div className='size-16 relative'>
                {category.image ? (
                    <Image fill src={getImagePath(category.image)} alt={category.name} style={{ objectFit: 'contain' }} />
                ) : (
                    <Image fill src={`/icon_${category.slug}.svg`} alt={category.name} />
                )}
            </div>
            <span className='font-bold'>{category.name}</span>
        </Link>
    )
}

export default CategoryIcon