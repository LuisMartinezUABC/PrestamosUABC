import Heading from '@/components/ui/Heading'
import RegisterForm from '@/components/auth/RegisterForm'
import { getSession } from '@/src/lib/auth'
import { redirect } from 'next/navigation'

export default async function RegisterPage() {
  const session = await getSession()
  if (session) redirect('/order')

  return (
    <div>
      <Heading>Crear cuenta</Heading>
      <RegisterForm />
    </div>
  )
}
