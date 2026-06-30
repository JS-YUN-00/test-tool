'use client'
import { useActionState } from 'react'
import { TaskStatus } from '@prisma/client'
import type { FormState } from '@/lib/forms'
import { Button } from '@/components/ui/Button'
import { FieldError } from '@/components/ui/FieldError'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'

type UserOption = {
  id: string
  email: string
  name: string | null
}

type TaskFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>
  users: UserOption[]
  submitLabel: string
  defaultValues?: {
    title?: string
    description?: string | null
    assigneeId?: string
    status?: TaskStatus
  }
}

export function TaskForm({ action, users, submitLabel, defaultValues }: TaskFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined)

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm">
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">{state.success}</p>}

      <div>
        <Label htmlFor="title">업무 제목</Label>
        <Input id="title" name="title" defaultValue={defaultValues?.title ?? ''} required />
        <FieldError messages={state?.fieldErrors?.title} />
      </div>

      <div>
        <Label htmlFor="description">설명</Label>
        <textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={defaultValues?.description ?? ''}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <FieldError messages={state?.fieldErrors?.description} />
      </div>

      <div>
        <Label htmlFor="assigneeId">담당자</Label>
        <select
          id="assigneeId"
          name="assigneeId"
          defaultValue={defaultValues?.assigneeId ?? ''}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          required
        >
          <option value="">담당자를 선택하세요</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name ?? user.email}
            </option>
          ))}
        </select>
        <FieldError messages={state?.fieldErrors?.assigneeId} />
      </div>

      {defaultValues?.status ? (
        <div>
          <Label htmlFor="status">상태</Label>
          <select
            id="status"
            name="status"
            defaultValue={defaultValues.status}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="WAITING">대기</option>
            <option value="IN_PROGRESS">진행 중</option>
            <option value="DONE">완료</option>
          </select>
          <FieldError messages={state?.fieldErrors?.status} />
        </div>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  )
}
