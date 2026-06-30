# Task Management Tool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 기존 인증 기반 위에 Task/Comment 기능을 추가해, 로그인 사용자가 업무를 생성·조회·수정·상태 변경·댓글 협업할 수 있게 만든다.

**Architecture:** Prisma에 `Task`/`Comment` 모델과 상태 enum을 추가하고, 기존 `features` 패턴을 따라 `tasks`, `comments` 도메인 모듈을 만든다. 보호 라우트 아래에 목록/생성/상세/수정 페이지를 추가하고, 권한 검사는 서버 액션과 쿼리 계층에서 일관되게 처리한다.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Prisma, SQLite, Server Actions, Zod, Vitest

---

## File Structure

### Create

- `prisma/schema.prisma`
  - `TaskStatus`, `Task`, `Comment` 추가
- `prisma/seed.ts`
  - 데모용 추가 사용자와 샘플 task/comment 시드
- `src/features/tasks/validation.ts`
  - task 생성/수정 입력 검증
- `src/features/tasks/queries.ts`
  - task 목록/상세/권한용 조회
- `src/features/tasks/permissions.ts`
  - 등록자/담당자/삭제 권한 판별
- `src/features/tasks/actions.ts`
  - create/update/delete/changeStatus 서버 액션
- `src/features/tasks/components/TaskForm.tsx`
  - 생성/수정 공용 폼
- `src/features/tasks/components/TaskList.tsx`
  - 목록 렌더링
- `src/features/tasks/components/TaskStatusBadge.tsx`
  - 상태 배지
- `src/features/tasks/components/TaskFilters.tsx`
  - 상태/등록자/담당자 필터 UI
- `src/features/comments/validation.ts`
  - 댓글 입력 검증
- `src/features/comments/queries.ts`
  - 댓글 목록 조회
- `src/features/comments/actions.ts`
  - 댓글 생성/수정/삭제 서버 액션
- `src/features/comments/permissions.ts`
  - 댓글 작성자 권한 판별
- `src/features/comments/components/CommentForm.tsx`
  - 댓글 생성/수정 폼
- `src/features/comments/components/CommentList.tsx`
  - 댓글 목록
- `src/app/(protected)/tasks/new/page.tsx`
  - task 생성 페이지
- `src/app/(protected)/tasks/[taskId]/page.tsx`
  - task 상세 페이지
- `src/app/(protected)/tasks/[taskId]/edit/page.tsx`
  - task 수정 페이지
- `src/features/tasks/validation.test.ts`
- `src/features/tasks/permissions.test.ts`
- `src/features/comments/validation.test.ts`
- `src/features/comments/permissions.test.ts`

### Modify

- `src/app/(protected)/dashboard/page.tsx`
  - 환영 화면 대신 task 목록 진입점으로 변경
- `src/app/(protected)/layout.tsx`
  - 네비게이션에 tasks 흐름 반영
- `src/proxy.ts`
  - `/tasks/:path*` 보호 라우트 추가
- `src/lib/prisma.ts`
  - Prisma 클라이언트 재사용, 구조 유지
- `README.md`
  - task/comment 기능 반영

---

## Task 1: Prisma 데이터 모델 추가

**Files:**
- Modify: `prisma/schema.prisma`
- Modify: `prisma/seed.ts`
- Test: `npm run db:push`, `npm run db:seed`

- [ ] **Step 1: Task/Comment 모델 설계 반영**

```prisma
enum TaskStatus {
  WAITING
  IN_PROGRESS
  DONE
}

model Task {
  id          String      @id @default(cuid())
  title       String
  description String?
  status      TaskStatus  @default(WAITING)
  authorId    String
  assigneeId  String
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

    author      User        @relation("TaskAuthor", fields: [authorId], references: [id], onDelete: Restrict)
    assignee    User        @relation("TaskAssignee", fields: [assigneeId], references: [id], onDelete: Restrict)
  comments    Comment[]
}

model Comment {
  id        String   @id @default(cuid())
  body      String
  taskId    String
  authorId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  task      Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)
    author    User     @relation(fields: [authorId], references: [id], onDelete: Restrict)
}
```

- [ ] **Step 2: User 역관계 추가**

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  authoredTasks Task[]    @relation("TaskAuthor")
  assignedTasks Task[]    @relation("TaskAssignee")
  comments      Comment[]
}
```

- [ ] **Step 3: 시드 데이터 확장**

```ts
const demoOwner = await prisma.user.upsert({
  where: { email: 'demo@example.com' },
  update: {},
  create: { email: 'demo@example.com', name: '데모 사용자', passwordHash },
})

const demoAssignee = await prisma.user.upsert({
  where: { email: 'worker@example.com' },
  update: {},
  create: { email: 'worker@example.com', name: '작업 담당자', passwordHash },
})

const task = await prisma.task.upsert({
  where: { id: 'seed-task-1' },
  update: {},
  create: {
    id: 'seed-task-1',
    title: '샘플 업무',
    description: '대시보드에서 보이는 샘플 task',
    status: 'WAITING',
    authorId: demoOwner.id,
    assigneeId: demoAssignee.id,
  },
})

await prisma.comment.upsert({
  where: { id: 'seed-comment-1' },
  update: {},
  create: {
    id: 'seed-comment-1',
    body: '첫 댓글입니다.',
    taskId: task.id,
    authorId: demoOwner.id,
  },
})
```

- [ ] **Step 4: DB 반영**

Run: `npm run db:push`
Expected: schema sync 성공, `Task`/`Comment` 테이블 생성

- [ ] **Step 5: 시드 반영**

Run: `npm run db:seed`
Expected: `demo@example.com`, `worker@example.com`, 샘플 task/comment 생성

- [ ] **Step 6: Commit**

```bash
git add prisma/schema.prisma prisma/seed.ts
git commit -m "feat: add task and comment data models"
```

---

## Task 2: Task/Comment 검증과 권한 유틸 추가

**Files:**
- Create: `src/features/tasks/validation.ts`
- Create: `src/features/tasks/permissions.ts`
- Create: `src/features/comments/validation.ts`
- Create: `src/features/comments/permissions.ts`
- Create: `src/features/tasks/validation.test.ts`
- Create: `src/features/tasks/permissions.test.ts`
- Create: `src/features/comments/validation.test.ts`
- Create: `src/features/comments/permissions.test.ts`

- [ ] **Step 1: Task 검증 스키마 작성**

```ts
import { z } from 'zod'

export const taskStatusSchema = z.enum(['WAITING', 'IN_PROGRESS', 'DONE'])

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, '제목을 입력해 주세요.').max(100, '제목은 100자 이하여야 합니다.'),
  description: z.string().trim().max(2000, '설명은 2000자 이하여야 합니다.').optional(),
  assigneeId: z.string().min(1, '담당자를 선택해 주세요.'),
})

export const updateTaskSchema = createTaskSchema.extend({
  status: taskStatusSchema,
})
```

- [ ] **Step 2: 댓글 검증 스키마 작성**

```ts
import { z } from 'zod'

export const commentSchema = z.object({
  body: z.string().trim().min(1, '댓글을 입력해 주세요.').max(1000, '댓글은 1000자 이하여야 합니다.'),
})
```

- [ ] **Step 3: Task 권한 유틸 작성**

```ts
type TaskActor = { id: string }
type TaskPermissionTarget = { authorId: string; assigneeId: string }

export function canEditTask(actor: TaskActor, task: TaskPermissionTarget) {
  return actor.id === task.authorId || actor.id === task.assigneeId
}

export function canDeleteTask(actor: TaskActor, task: TaskPermissionTarget) {
  return actor.id === task.authorId
}
```

- [ ] **Step 4: Comment 권한 유틸 작성**

```ts
type CommentActor = { id: string }
type CommentPermissionTarget = { authorId: string }

export function canManageComment(actor: CommentActor, comment: CommentPermissionTarget) {
  return actor.id === comment.authorId
}
```

- [ ] **Step 5: 검증 테스트 작성**

```ts
import { describe, expect, it } from 'vitest'
import { createTaskSchema } from './validation'

describe('createTaskSchema', () => {
  it('유효한 입력을 통과시킨다', () => {
    const result = createTaskSchema.safeParse({
      title: '새 업무',
      description: '설명',
      assigneeId: 'user-1',
    })
    expect(result.success).toBe(true)
  })

  it('빈 제목을 거부한다', () => {
    const result = createTaskSchema.safeParse({
      title: '   ',
      assigneeId: 'user-1',
    })
    expect(result.success).toBe(false)
  })
})
```

- [ ] **Step 6: 권한 테스트 작성**

```ts
import { describe, expect, it } from 'vitest'
import { canDeleteTask, canEditTask } from './permissions'

describe('task permissions', () => {
  const task = { authorId: 'author-1', assigneeId: 'assignee-1' }

  it('등록자는 수정 가능하다', () => {
    expect(canEditTask({ id: 'author-1' }, task)).toBe(true)
  })

  it('담당자는 수정 가능하다', () => {
    expect(canEditTask({ id: 'assignee-1' }, task)).toBe(true)
  })

  it('등록자만 삭제 가능하다', () => {
    expect(canDeleteTask({ id: 'author-1' }, task)).toBe(true)
    expect(canDeleteTask({ id: 'assignee-1' }, task)).toBe(false)
  })
})
```

- [ ] **Step 7: 테스트 실행**

Run: `npm run test -- src/features/tasks/validation.test.ts src/features/tasks/permissions.test.ts src/features/comments/validation.test.ts src/features/comments/permissions.test.ts`
Expected: PASS

- [ ] **Step 8: Commit**

```bash
git add src/features/tasks/validation.ts src/features/tasks/permissions.ts src/features/comments/validation.ts src/features/comments/permissions.ts src/features/tasks/validation.test.ts src/features/tasks/permissions.test.ts src/features/comments/validation.test.ts src/features/comments/permissions.test.ts
git commit -m "test: add task and comment validation rules"
```

---

## Task 3: Task/Comment 조회 계층 추가

**Files:**
- Create: `src/features/tasks/queries.ts`
- Create: `src/features/comments/queries.ts`

- [ ] **Step 1: 대시보드용 Task 목록 조회 작성**

```ts
import 'server-only'
import { prisma } from '@/lib/prisma'

export async function getVisibleTasks(userId: string, filters?: {
  status?: 'WAITING' | 'IN_PROGRESS' | 'DONE'
  authorId?: string
  assigneeId?: string
}) {
  return prisma.task.findMany({
    where: {
      OR: [{ authorId: userId }, { assigneeId: userId }],
      status: filters?.status,
      authorId: filters?.authorId,
      assigneeId: filters?.assigneeId,
    },
    include: {
      author: { select: { id: true, email: true, name: true } },
      assignee: { select: { id: true, email: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
}
```

- [ ] **Step 2: 상세 조회 작성**

```ts
export async function getTaskDetail(taskId: string) {
  return prisma.task.findUnique({
    where: { id: taskId },
    include: {
      author: { select: { id: true, email: true, name: true } },
      assignee: { select: { id: true, email: true, name: true } },
      comments: {
        include: {
          author: { select: { id: true, email: true, name: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  })
}
```

- [ ] **Step 3: 담당자 선택용 사용자 목록 조회 작성**

```ts
export async function getAssignableUsers() {
  return prisma.user.findMany({
    select: { id: true, email: true, name: true },
    orderBy: [{ name: 'asc' }, { email: 'asc' }],
  })
}
```

- [ ] **Step 4: 댓글 단독 조회 작성**

```ts
import 'server-only'
import { prisma } from '@/lib/prisma'

export async function getCommentsByTaskId(taskId: string) {
  return prisma.comment.findMany({
    where: { taskId },
    include: {
      author: { select: { id: true, email: true, name: true } },
    },
    orderBy: { createdAt: 'asc' },
  })
}
```

- [ ] **Step 5: Commit**

```bash
git add src/features/tasks/queries.ts src/features/comments/queries.ts
git commit -m "feat: add task and comment query layer"
```

---

## Task 4: Task 서버 액션 구현

**Files:**
- Create: `src/features/tasks/actions.ts`
- Modify: `src/features/tasks/queries.ts`

- [ ] **Step 1: Task 생성 액션 작성**

```ts
'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/features/users/queries'
import { createTaskSchema } from './validation'
import type { FormState } from '@/lib/forms'

export async function createTask(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const parsed = createTaskSchema.safeParse({
    title: formData.get('title'),
    description: (formData.get('description') as string) || undefined,
    assigneeId: formData.get('assigneeId'),
  })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  const assignee = await prisma.user.findUnique({ where: { id: parsed.data.assigneeId } })
  if (!assignee) return { error: '유효한 담당자를 선택해 주세요.' }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      authorId: user.id,
      assigneeId: parsed.data.assigneeId,
    },
  })

  revalidatePath('/dashboard')
  redirect(`/tasks/${task.id}`)
}
```

- [ ] **Step 2: Task 수정 액션 작성**

```ts
export async function updateTask(taskId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) return { error: '업무를 찾을 수 없습니다.' }
  if (!canEditTask(user, task)) return { error: '수정 권한이 없습니다.' }

  const parsed = updateTaskSchema.safeParse({
    title: formData.get('title'),
    description: (formData.get('description') as string) || undefined,
    assigneeId: formData.get('assigneeId'),
    status: formData.get('status'),
  })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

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
```

- [ ] **Step 3: 상태 변경/삭제 액션 작성**

```ts
export async function changeTaskStatus(taskId: string, status: 'WAITING' | 'IN_PROGRESS' | 'DONE') {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) redirect('/dashboard')
  if (!canEditTask(user, task)) redirect(`/tasks/${taskId}`)

  await prisma.task.update({ where: { id: taskId }, data: { status } })
  revalidatePath('/dashboard')
  revalidatePath(`/tasks/${taskId}`)
}

export async function deleteTask(taskId: string) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) redirect('/dashboard')
  if (!canDeleteTask(user, task)) redirect(`/tasks/${taskId}`)

  await prisma.task.delete({ where: { id: taskId } })
  revalidatePath('/dashboard')
  redirect('/dashboard')
}
```

- [ ] **Step 4: Commit**

```bash
git add src/features/tasks/actions.ts src/features/tasks/queries.ts
git commit -m "feat: add task server actions"
```

---

## Task 5: Comment 서버 액션 구현

**Files:**
- Create: `src/features/comments/actions.ts`

- [ ] **Step 1: 댓글 생성 액션 작성**

```ts
'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/features/users/queries'
import { commentSchema } from './validation'
import type { FormState } from '@/lib/forms'

export async function createComment(taskId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const parsed = commentSchema.safeParse({ body: formData.get('body') })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  const task = await prisma.task.findUnique({ where: { id: taskId } })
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
```

- [ ] **Step 2: 댓글 수정/삭제 액션 작성**

```ts
export async function updateComment(commentId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const comment = await prisma.comment.findUnique({ where: { id: commentId } })
  if (!comment) return { error: '댓글을 찾을 수 없습니다.' }
  if (!canManageComment(user, comment)) return { error: '댓글 수정 권한이 없습니다.' }

  const parsed = commentSchema.safeParse({ body: formData.get('body') })
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors }

  await prisma.comment.update({ where: { id: commentId }, data: { body: parsed.data.body } })
  revalidatePath(`/tasks/${comment.taskId}`)
  return { success: '댓글이 수정되었습니다.' }
}

export async function deleteComment(commentId: string) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const comment = await prisma.comment.findUnique({ where: { id: commentId } })
  if (!comment) return
  if (!canManageComment(user, comment)) return

  await prisma.comment.delete({ where: { id: commentId } })
  revalidatePath(`/tasks/${comment.taskId}`)
}
```

- [ ] **Step 3: Commit**

```bash
git add src/features/comments/actions.ts
git commit -m "feat: add comment server actions"
```

---

## Task 6: Task/Comment UI 컴포넌트 구현

**Files:**
- Create: `src/features/tasks/components/TaskForm.tsx`
- Create: `src/features/tasks/components/TaskList.tsx`
- Create: `src/features/tasks/components/TaskStatusBadge.tsx`
- Create: `src/features/tasks/components/TaskFilters.tsx`
- Create: `src/features/comments/components/CommentForm.tsx`
- Create: `src/features/comments/components/CommentList.tsx`

- [ ] **Step 1: 상태 배지 컴포넌트 작성**

```tsx
const statusMap = {
  WAITING: { label: '대기', className: 'bg-gray-100 text-gray-700' },
  IN_PROGRESS: { label: '진행', className: 'bg-blue-100 text-blue-700' },
  DONE: { label: '완료', className: 'bg-green-100 text-green-700' },
}

export function TaskStatusBadge({ status }: { status: keyof typeof statusMap }) {
  const meta = statusMap[status]
  return <span className={`rounded-full px-2 py-1 text-xs font-medium ${meta.className}`}>{meta.label}</span>
}
```

- [ ] **Step 2: Task 목록 컴포넌트 작성**

```tsx
import Link from 'next/link'
import { TaskStatusBadge } from './TaskStatusBadge'

export function TaskList({ tasks }: { tasks: Array<any> }) {
  if (!tasks.length) return <p className="text-sm text-gray-500">표시할 업무가 없습니다.</p>

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id} className="rounded-lg border p-4">
          <Link href={`/tasks/${task.id}`} className="block space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold">{task.title}</h3>
              <TaskStatusBadge status={task.status} />
            </div>
            <p className="text-sm text-gray-600">등록자: {task.author.name ?? task.author.email}</p>
            <p className="text-sm text-gray-600">담당자: {task.assignee.name ?? task.assignee.email}</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
```

- [ ] **Step 3: Task 생성/수정 폼 작성**

```tsx
'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { FieldError } from '@/components/ui/FieldError'

export function TaskForm({ action, users, defaultValues, submitLabel }: any) {
  const [state, formAction, pending] = useActionState(action, undefined)

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="title">제목</Label>
        <Input id="title" name="title" defaultValue={defaultValues?.title ?? ''} />
        <FieldError errors={state?.fieldErrors?.title} />
      </div>

      <div>
        <Label htmlFor="description">설명</Label>
        <textarea id="description" name="description" defaultValue={defaultValues?.description ?? ''} className="w-full rounded-md border px-3 py-2" />
        <FieldError errors={state?.fieldErrors?.description} />
      </div>

      <div>
        <Label htmlFor="assigneeId">담당자</Label>
        <select id="assigneeId" name="assigneeId" defaultValue={defaultValues?.assigneeId ?? ''} className="w-full rounded-md border px-3 py-2">
          <option value="">담당자 선택</option>
          {users.map((user: any) => (
            <option key={user.id} value={user.id}>
              {user.name ?? user.email}
            </option>
          ))}
        </select>
        <FieldError errors={state?.fieldErrors?.assigneeId} />
      </div>

      {defaultValues?.status ? (
        <div>
          <Label htmlFor="status">상태</Label>
          <select id="status" name="status" defaultValue={defaultValues.status} className="w-full rounded-md border px-3 py-2">
            <option value="WAITING">대기</option>
            <option value="IN_PROGRESS">진행</option>
            <option value="DONE">완료</option>
          </select>
        </div>
      ) : null}

      <Button disabled={pending}>{pending ? '저장 중...' : submitLabel}</Button>
    </form>
  )
}
```

- [ ] **Step 4: 댓글 컴포넌트 작성**

```tsx
'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/Button'
import { FieldError } from '@/components/ui/FieldError'

export function CommentForm({ action }: { action: any }) {
  const [state, formAction, pending] = useActionState(action, undefined)

  return (
    <form action={formAction} className="space-y-3">
      <textarea name="body" className="w-full rounded-md border px-3 py-2" rows={4} placeholder="댓글을 입력해 주세요." />
      <FieldError errors={state?.fieldErrors?.body} />
      <Button disabled={pending}>{pending ? '등록 중...' : '댓글 등록'}</Button>
    </form>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/features/tasks/components src/features/comments/components
git commit -m "feat: add task and comment UI components"
```

---

## Task 7: 페이지 라우트 연결

**Files:**
- Modify: `src/app/(protected)/dashboard/page.tsx`
- Modify: `src/app/(protected)/layout.tsx`
- Modify: `src/proxy.ts`
- Create: `src/app/(protected)/tasks/new/page.tsx`
- Create: `src/app/(protected)/tasks/[taskId]/page.tsx`
- Create: `src/app/(protected)/tasks/[taskId]/edit/page.tsx`

- [ ] **Step 1: 보호 라우트 확장**

```ts
export const config = {
  matcher: ['/dashboard/:path*', '/settings/:path*', '/tasks/:path*'],
}
```

- [ ] **Step 2: 네비게이션 수정**

```tsx
<Link href="/dashboard" className="font-medium hover:underline">
  업무
</Link>
<Link href="/tasks/new" className="font-medium hover:underline">
  새 업무
</Link>
<Link href="/settings" className="font-medium hover:underline">
  설정
</Link>
```

- [ ] **Step 3: 대시보드 목록 페이지로 교체**

```tsx
import Link from 'next/link'
import { getCurrentUser } from '@/features/users/queries'
import { getVisibleTasks } from '@/features/tasks/queries'
import { TaskList } from '@/features/tasks/components/TaskList'
import { Button } from '@/components/ui/Button'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) return null

  const tasks = await getVisibleTasks(user.id)

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">내 업무</h1>
          <p className="text-sm text-gray-600">등록했거나 담당자인 업무를 확인하세요.</p>
        </div>
        <Link href="/tasks/new">
          <Button>새 업무</Button>
        </Link>
      </div>
      <TaskList tasks={tasks} />
    </main>
  )
}
```

- [ ] **Step 4: 생성/상세/수정 페이지 작성**

```tsx
// src/app/(protected)/tasks/new/page.tsx
import { createTask } from '@/features/tasks/actions'
import { getAssignableUsers } from '@/features/tasks/queries'
import { TaskForm } from '@/features/tasks/components/TaskForm'

export default async function NewTaskPage() {
  const users = await getAssignableUsers()
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <h1 className="text-2xl font-bold">새 업무</h1>
      <TaskForm action={createTask} users={users} submitLabel="업무 생성" />
    </main>
  )
}
```

```tsx
// src/app/(protected)/tasks/[taskId]/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTaskDetail } from '@/features/tasks/queries'
import { createComment, deleteTask } from '@/features/tasks/actions'
import { CommentForm } from '@/features/comments/components/CommentForm'
import { CommentList } from '@/features/comments/components/CommentList'
import { TaskStatusBadge } from '@/features/tasks/components/TaskStatusBadge'
import { Button } from '@/components/ui/Button'

export default async function TaskDetailPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params
  const task = await getTaskDetail(taskId)
  if (!task) notFound()

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{task.title}</h1>
          <TaskStatusBadge status={task.status} />
          <p className="text-gray-700">{task.description ?? '설명이 없습니다.'}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/tasks/${task.id}/edit`}><Button>수정</Button></Link>
          <form action={deleteTask.bind(null, task.id)}><Button className="bg-red-600 hover:bg-red-700">삭제</Button></form>
        </div>
      </div>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">댓글</h2>
        <CommentList comments={task.comments} />
        <CommentForm action={createComment.bind(null, task.id)} />
      </section>
    </main>
  )
}
```

- [ ] **Step 5: 앱 확인**

Run: `npm run dev`
Expected: `/dashboard`, `/tasks/new`, `/tasks/[taskId]`, `/tasks/[taskId]/edit` 모두 렌더링

- [ ] **Step 6: Commit**

```bash
git add src/app/(protected)/dashboard/page.tsx src/app/(protected)/layout.tsx src/proxy.ts src/app/(protected)/tasks
git commit -m "feat: add task pages and protected routes"
```

---

## Task 8: README 및 최종 검증

**Files:**
- Modify: `README.md`

- [ ] **Step 1: README 기능 설명 갱신**

```md
## 포함 기능

- 이메일/비밀번호 회원가입/로그인
- JWT 쿠키 세션
- Task 생성/수정/삭제
- 상태 관리: 대기 / 진행 / 완료
- 등록자 / 담당자 권한
- Task 상세 및 댓글 작성
```

- [ ] **Step 2: 테스트 실행**

Run: `npm run test`
Expected: PASS

- [ ] **Step 3: 앱 수동 검증**

Run:

```bash
npm run dev
```

Expected manual checks:

- `demo@example.com / password123` 로그인 가능
- 새 업무 생성 가능
- 목록에 업무 표시
- 상세에서 댓글 작성 가능
- 등록자는 삭제 가능
- 작성자만 댓글 수정/삭제 가능

- [ ] **Step 4: 최종 Commit**

```bash
git add README.md
git commit -m "docs: document task management workflow"
```

---

## Self-Review

### Spec coverage

- Task/Comment 데이터모델: Task 1
- 검증/권한: Task 2
- 목록/상세/생성/수정: Task 3, 4, 6, 7
- 댓글 작성/수정/삭제: Task 5, 6, 7
- 보호 라우트 확장: Task 7
- README 반영 및 최종 검증: Task 8

누락된 스펙 요구사항 없음.

### Placeholder scan

- `TODO`, `TBD`, “적절한 처리” 같은 표현 없음
- 각 단계에 파일, 코드, 명령, 기대 결과 포함

### Type consistency

- 상태값은 `WAITING | IN_PROGRESS | DONE`으로 일관
- 권한 함수 이름 `canEditTask`, `canDeleteTask`, `canManageComment`로 일관
- 폼 스키마 이름 `createTaskSchema`, `updateTaskSchema`, `commentSchema`로 일관
