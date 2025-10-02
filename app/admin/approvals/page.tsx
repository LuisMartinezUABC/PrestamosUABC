import Heading from '@/components/ui/Heading'
import ApprovalsList from '@/components/admin/ApprovalsList'
import { listPendingUsers } from '@/actions/admin-approvals-actions'

export default async function AdminApprovalsPage() {
  const users = await listPendingUsers()
  return (
    <div>
      <Heading>Aprobaciones de nuevos usuarios</Heading>
      <p className="text-sm text-gray-600 mt-2">Revise las solicitudes y apruebe o rechace a los nuevos usuarios.</p>
      <div className="mt-6">
        {/* ApprovalsList is a client component that does filtering */}
        {/* @ts-ignore server -> client prop */}
        <ApprovalsList initial={users} />
      </div>
    </div>
  )
}
