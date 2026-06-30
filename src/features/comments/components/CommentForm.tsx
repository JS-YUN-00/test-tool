'use client'
import { useActionState } from 'react'
import type { FormState } from '@/lib/forms'
import { Button } from '@/components/ui/Button'
import { FieldError } from '@/components/ui/FieldError'

type CommentFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>
  defaultValue?: string
  submitLabel: string
}

export function CommentForm({ action, defaultValue = '', submitLabel }: CommentFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined)

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">{state.success}</p>}
      <textarea
        name="body"
        rows={4}
        defaultValue={defaultValue}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        placeholder="댓글을 입력하세요"
      />
      <FieldError messages={state?.fieldErrors?.body} />
      <Button type="submit" disabled={pending}>
        {pending ? '저장 중...' : submitLabel}
      </Button>
    </form>
  )
}
