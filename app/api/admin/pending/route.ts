import { NextResponse } from 'next/server'
import { listPendingUsers } from '@/actions/admin-approvals-actions'

export async function GET() {
  const users = await listPendingUsers()
  return NextResponse.json(users)
}
