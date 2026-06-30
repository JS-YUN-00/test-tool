import 'server-only'
import { prisma } from '@/lib/prisma'
import { Prisma, TaskStatus } from '@prisma/client'

type VisibleTaskFilters = {
  status?: TaskStatus
  authorId?: string
  assigneeId?: string
}

const userSelect = {
  id: true,
  email: true,
  name: true,
} as const

export function getVisibleTaskWhere(userId: string): Prisma.TaskWhereInput {
  return {
    OR: [{ authorId: userId }, { assigneeId: userId }],
  }
}

export async function getVisibleTasks(userId: string, filters?: VisibleTaskFilters) {
  return prisma.task.findMany({
    where: {
      ...getVisibleTaskWhere(userId),
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.authorId ? { authorId: filters.authorId } : {}),
      ...(filters?.assigneeId ? { assigneeId: filters.assigneeId } : {}),
    },
    include: {
      author: { select: userSelect },
      assignee: { select: userSelect },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getTaskDetail(taskId: string, viewerUserId: string) {
  return prisma.task.findFirst({
    where: {
      id: taskId,
      ...getVisibleTaskWhere(viewerUserId),
    },
    include: {
      author: { select: userSelect },
      assignee: { select: userSelect },
      comments: {
        include: {
          author: { select: userSelect },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  })
}

export async function getAssignableUsers() {
  return prisma.user.findMany({
    select: userSelect,
    orderBy: [{ name: 'asc' }, { email: 'asc' }],
  })
}
