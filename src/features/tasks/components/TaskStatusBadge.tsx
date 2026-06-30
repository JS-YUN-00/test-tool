import { TaskStatus } from '@prisma/client'

const statusMeta: Record<TaskStatus, { label: string; className: string }> = {
  WAITING: {
    label: '대기',
    className: 'bg-gray-100 text-gray-700',
  },
  IN_PROGRESS: {
    label: '진행 중',
    className: 'bg-blue-100 text-blue-700',
  },
  DONE: {
    label: '완료',
    className: 'bg-green-100 text-green-700',
  },
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const meta = statusMeta[status]

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${meta.className}`}>
      {meta.label}
    </span>
  )
}
