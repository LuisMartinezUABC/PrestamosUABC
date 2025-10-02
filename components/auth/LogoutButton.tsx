'use client'

import { useTransition } from 'react'
import { logoutAction } from '@/actions/auth-actions'
import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const [pending, start] = useTransition()
  const router = useRouter()
  return (
    <button
      onClick={() => start(async () => { await logoutAction(); router.replace('/home') })}
      className="text-sm text-gray-700 hover:underline"
      disabled={pending}
    >{pending ? 'Saliendo…' : 'Cerrar sesión'}</button>
  )
}
