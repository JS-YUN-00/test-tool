'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import type { FormState } from '@/lib/forms'
import { getCurrentUser } from '@/features/users/queries'
import { canDeleteTask, canEditTask } from './permissions'
import { createTaskSchema, taskStatusSchema, updateTaskSchema } from './validation'

async function getTaskForMutation(taskId: string) {
  return prisma.task.findUnique({
    where: { id: taskId },
    select: { id: true, authorId: true, assigneeId: true },
  })
}

async function assigneeExists(assigneeId: string) {
  const assignee = await prisma.user.findUnique({
    where: { id: assigneeId },
    select: { id: true },
  })

  return Boolean(assignee)
}

export async function createTask(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const parsed = createTaskSchema.safeParse({
    title: formData.get('title'),
    description: (formData.get('description') as string) || undefined,
    assigneeId: formData.get('assigneeId'),
  })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  if (!(await assigneeExists(parsed.data.assigneeId))) {
    return { fieldErrors: { assigneeId: ['담당자를 찾을 수 없습니다.'] } }
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      assigneeId: parsed.data.assigneeId,
      authorId: user.id,
    },
    select: { id: true },
  })

  revalidatePath('/dashboard')
  redirect(`/tasks/${task.id}`)
}

export async function updateTask(taskId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const task = await getTaskForMutation(taskId)
  if (!task) return { error: '업무를 찾을 수 없습니다.' }
  if (!canEditTask(user, task)) return { error: '이 업무를 수정할 권한이 없습니다.' }

  const parsed = updateTaskSchema.safeParse({
    title: formData.get('title'),
    description: (formData.get('description') as string) || undefined,
    assigneeId: formData.get('assigneeId'),
    status: formData.get('status'),
  })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  if (!(await assigneeExists(parsed.data.assigneeId))) {
    return { fieldErrors: { assigneeId: ['담당자를 찾을 수 없습니다.'] } }
  }

  await prisma.task.update({
    where: { id: taskId },
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      assigneeId: parsed.data.assigneeId,
      status: parsed.data.status,
    },
  })

  revalidatePath('/dashboard')
  revalidatePath(`/tasks/${taskId}`)
  return { success: '업무가 수정되었습니다.' }
}

export async function changeTaskStatus(taskId: string, status: string) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const task = await getTaskForMutation(taskId)
  if (!task) throw new Error('Task not found.')
  if (!canEditTask(user, task)) throw new Error('Not allowed to update this task.')

  const parsed = taskStatusSchema.safeParse(status)
  if (!parsed.success) throw new Error('Invalid task status.')

  await prisma.task.update({
    where: { id: taskId },
    data: { status: parsed.data },
  })

  revalidatePath('/dashboard')
  revalidatePath(`/tasks/${taskId}`)
}

export async function deleteTask(taskId: string) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const task = await getTaskForMutation(taskId)
  if (!task) redirect('/dashboard')
  if (!canDeleteTask(user, task)) redirect(`/tasks/${taskId}`)

  await prisma.task.delete({ where: { id: taskId } })
  revalidatePath('/dashboard')
  redirect('/dashboard')
}
