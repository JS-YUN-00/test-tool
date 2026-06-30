import Link from 'next/link'
import { TaskStatus } from '@prisma/client'
import { TaskStatusBadge } from './TaskStatusBadge'

type TaskListItem = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  author: { id: string; email: string; name: string | null }
  assignee: { id: string; email: string; name: string | null }
  createdAt: Date
}

export function TaskList({ tasks }: { tasks: TaskListItem[] }) {
  if (!tasks.length) {
    return (
      <div className="border border-dashed border-white/15 bg-white/[0.03] p-10 text-center text-sm text-white/52">
        아직 표시할 업무가 없습니다.
      </div>
    )
  }

  return (
    <ul className="space-y-4">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link
            href={`/tasks/${task.id}`}
            className="block border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition hover:border-[#d4001f]/70 hover:bg-white/[0.06]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-white">{task.title}</h2>
                <p className="text-sm leading-7 text-white/58">
                  {task.description || '설명이 없는 업무입니다.'}
                </p>
              </div>
              <TaskStatusBadge status={task.status} />
            </div>

            <div className="mt-5 grid gap-2 text-sm text-white/42 sm:grid-cols-3">
              <p>등록자: {task.author.name ?? task.author.email}</p>
              <p>담당자: {task.assignee.name ?? task.assignee.email}</p>
              <p>생성일: {task.createdAt.toLocaleDateString('ko-KR')}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
