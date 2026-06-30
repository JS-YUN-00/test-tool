'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import type { FormState } from '@/lib/forms'
import { getCurrentUser } from '@/features/users/queries'
import { canManageComment } from './permissions'
import { commentSchema } from './validation'

async function getCommentForMutation(commentId: string) {
  return prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, authorId: true, taskId: true },
  })
}

export async function createComment(
  taskId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const parsed = commentSchema.safeParse({
    body: formData.get('body'),
  })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { id: true },
  })
  if (!task) return { error: '업무를 찾을 수 없습니다.' }

  await prisma.comment.create({
    data: {
      body: parsed.data.body,
      taskId,
      authorId: user.id,
    },
  })

  revalidatePath(`/tasks/${taskId}`)
  return { success: '댓글이 등록되었습니다.' }
}

export async function updateComment(
  commentId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const comment = await getCommentForMutation(commentId)
  if (!comment) return { error: '댓글을 찾을 수 없습니다.' }
  if (!canManageComment(user, comment)) return { error: '이 댓글을 수정할 권한이 없습니다.' }

  const parsed = commentSchema.safeParse({
    body: formData.get('body'),
  })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  await prisma.comment.update({
    where: { id: commentId },
    data: { body: parsed.data.body },
  })

  revalidatePath(`/tasks/${comment.taskId}`)
  return { success: '댓글이 수정되었습니다.' }
}

export async function deleteComment(commentId: string) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const comment = await getCommentForMutation(commentId)
  if (!comment) return
  if (!canManageComment(user, comment)) return

  await prisma.comment.delete({ where: { id: commentId } })
  revalidatePath(`/tasks/${comment.taskId}`)
}
