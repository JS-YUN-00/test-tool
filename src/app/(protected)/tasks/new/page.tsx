import { createTask } from '@/features/tasks/actions'
import { TaskForm } from '@/features/tasks/components/TaskForm'
import { getAssignableUsers } from '@/features/tasks/queries'

export default async function NewTaskPage() {
  const users = await getAssignableUsers()

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">새 업무 만들기</h1>
        <p className="text-sm text-gray-600">제목, 설명, 담당자를 입력해 업무를 등록하세요.</p>
      </div>

      <TaskForm action={createTask} users={users} submitLabel="업무 등록" />
    </main>
  )
}
