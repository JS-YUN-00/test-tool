import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { createComment } from '@/features/comments/actions'
import { CommentForm } from '@/features/comments/components/CommentForm'
import { CommentList } from '@/features/comments/components/CommentList'
import { changeTaskStatus, deleteTask } from '@/features/tasks/actions'
import { canDeleteTask, canEditTask } from '@/features/tasks/permissions'
import { TaskStatusBadge } from '@/features/tasks/components/TaskStatusBadge'
import { getTaskDetail } from '@/features/tasks/queries'
import { getCurrentUser } from '@/features/users/queries'

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ taskId: string }>
}) {
  const user = await getCurrentUser()
  if (!user) notFound()

  const { taskId } = await params
  const task = await getTaskDetail(taskId, user.id)
  if (!task) notFound()

  const editable = canEditTask(user, task)
  const deletable = canDeleteTask(user, task)

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-8">
      <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <TaskStatusBadge status={task.status} />
            <h1 className="text-2xl font-bold">{task.title}</h1>
            <p className="whitespace-pre-wrap text-sm text-gray-700">
              {task.description || '설명이 없습니다.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {editable ? (
              <Link href={`/tasks/${task.id}/edit`}>
                <Button>업무 수정</Button>
              </Link>
            ) : null}

            {deletable ? (
              <form action={deleteTask.bind(null, task.id)}>
                <Button type="submit" className="bg-red-600 hover:bg-red-700">
                  업무 삭제
                </Button>
              </form>
            ) : null}
          </div>
        </div>

        <div className="grid gap-3 text-sm text-gray-600 md:grid-cols-2">
          <p>등록자: {task.author.name ?? task.author.email}</p>
          <p>담당자: {task.assignee.name ?? task.assignee.email}</p>
          <p>생성일: {task.createdAt.toLocaleDateString('ko-KR')}</p>
          <p>수정일: {task.updatedAt.toLocaleDateString('ko-KR')}</p>
        </div>

        {editable ? (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <form action={changeTaskStatus.bind(null, task.id, 'WAITING')}>
              <Button type="submit" className="bg-gray-700 hover:bg-gray-800">
                대기로 변경
              </Button>
            </form>
            <form action={changeTaskStatus.bind(null, task.id, 'IN_PROGRESS')}>
              <Button type="submit">진행 중으로 변경</Button>
            </form>
            <form action={changeTaskStatus.bind(null, task.id, 'DONE')}>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                완료로 변경
              </Button>
            </form>
          </div>
        ) : null}
      </section>

      <section className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">댓글</h2>
        <CommentForm action={createComment.bind(null, task.id)} submitLabel="댓글 등록" />
        <CommentList comments={task.comments} currentUserId={user.id} />
      </section>
    </main>
  )
}
