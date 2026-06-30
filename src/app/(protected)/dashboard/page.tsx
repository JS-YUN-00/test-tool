import { TaskStatus } from '@prisma/client'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { getVisibleTasks, getAssignableUsers } from '@/features/tasks/queries'
import { TaskFilters } from '@/features/tasks/components/TaskFilters'
import { TaskList } from '@/features/tasks/components/TaskList'
import { getCurrentUser } from '@/features/users/queries'

function readSearchParam(value: string | string[] | undefined) {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function parseStatus(value: string | undefined): TaskStatus | undefined {
  if (value === 'WAITING' || value === 'IN_PROGRESS' || value === 'DONE') {
    return value
  }

  return undefined
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await getCurrentUser()
  if (!user) return null

  const params = await searchParams
  const filters = {
    status: parseStatus(readSearchParam(params.status)),
    authorId: readSearchParam(params.authorId),
    assigneeId: readSearchParam(params.assigneeId),
  }

  const [tasks, users] = await Promise.all([getVisibleTasks(user.id, filters), getAssignableUsers()])

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <div className="flex flex-col gap-5 border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/45">Scuderia Desk</p>
          <h1 className="text-3xl font-semibold text-white md:text-4xl">Mission Control</h1>
          <p className="max-w-2xl text-sm leading-7 text-white/62">
            {user.name ?? user.email}님의 업무 흐름을 한 번에 조망하고, 고우선 작업을 빠르게 밀어붙일 수
            있는 대시보드입니다.
          </p>
        </div>
        <Link href="/tasks/new">
          <Button>Create Task</Button>
        </Link>
      </div>

      <TaskFilters users={users} currentFilters={filters} />
      <TaskList tasks={tasks} />
    </main>
  )
}
