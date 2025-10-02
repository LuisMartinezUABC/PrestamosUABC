import Heading from '@/components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import EditUserForm from '@/components/admin/EditUserForm'
import { notFound } from 'next/navigation'

async function getUser(id: number) {
  return prisma.user.findUnique({ where: { id } })
}

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idStr } = await params
  const id = Number(idStr)
  if (Number.isNaN(id)) notFound()
  const user = await getUser(id)
  if (!user) notFound()
  return (
    <div>
      <Heading>Editar usuario</Heading>
      <EditUserForm user={user} />
    </div>
  )
}
