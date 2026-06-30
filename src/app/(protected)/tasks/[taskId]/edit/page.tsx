import { notFound } from 'next/navigation'
import { updateTask } from '@/features/tasks/actions'
import { canEditTask } from '@/features/tasks/permissions'
import { TaskForm } from '@/features/tasks/components/TaskForm'
import { getAssignableUsers, getTaskDetail } from '@/features/tasks/queries'
import { getCurrentUser } from '@/features/users/queries'

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ taskId: string }>
}) {
  const user = await getCurrentUser()
  if (!user) notFound()

  const { taskId } = await params
  const [task, users] = await Promise.all([getTaskDetail(taskId, user.id), getAssignableUsers()])
  if (!task) notFound()
  if (!canEditTask(user, task)) notFound()

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">업무 수정</h1>
        <p className="text-sm text-gray-600">제목, 설명, 상태, 담당자를 수정할 수 있습니다.</p>
      </div>

      <TaskForm
        action={updateTask.bind(null, task.id)}
        users={users}
        submitLabel="업무 저장"
        defaultValues={{
          title: task.title,
          description: task.description,
          assigneeId: task.assigneeId,
          status: task.status,
        }}
      />
    </main>
  )
}
