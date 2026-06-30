import 'server-only'
import { prisma } from '@/lib/prisma'
import { getVisibleTaskWhere } from '@/features/tasks/queries'

const userSelect = {
  id: true,
  email: true,
  name: true,
} as const

export async function getCommentsByTaskId(taskId: string, viewerUserId: string) {
  return prisma.comment.findMany({
    where: {
      taskId,
      task: getVisibleTaskWhere(viewerUserId),
    },
    include: {
      author: { select: userSelect },
    },
    orderBy: { createdAt: 'asc' },
  })
}
