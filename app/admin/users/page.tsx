import Heading from '@/components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import UsersListClient from '@/components/admin/UsersListClient'

async function getUsers() {
  return prisma.user.findMany({ orderBy: { id: 'desc' } })
}

export default async function AdminUsersPage() {
  const users = await getUsers()
  return (
    <div>
      <Heading>Usuarios</Heading>
      <div className="mt-6">
        {/* Client-side interactive list: search, filters, inline actions */}
        <UsersListClient initialUsers={users as any} />
      </div>
    </div>
  )
}
