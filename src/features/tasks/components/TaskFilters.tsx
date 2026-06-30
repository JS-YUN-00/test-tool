import { TaskStatus } from '@prisma/client'

type FilterUser = {
  id: string
  email: string
  name: string | null
}

type TaskFiltersProps = {
  users: FilterUser[]
  currentFilters: {
    status?: TaskStatus
    authorId?: string
    assigneeId?: string
  }
}

export function TaskFilters({ users, currentFilters }: TaskFiltersProps) {
  return (
    <form className="grid gap-3 border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl md:grid-cols-4">
      <select
        name="status"
        defaultValue={currentFilters.status ?? ''}
        className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-white outline-none"
      >
        <option value="" className="text-black">
          전체 상태
        </option>
        <option value="WAITING" className="text-black">
          대기
        </option>
        <option value="IN_PROGRESS" className="text-black">
          진행 중
        </option>
        <option value="DONE" className="text-black">
          완료
        </option>
      </select>

      <select
        name="authorId"
        defaultValue={currentFilters.authorId ?? ''}
        className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-white outline-none"
      >
        <option value="" className="text-black">
          전체 등록자
        </option>
        {users.map((user) => (
          <option key={user.id} value={user.id} className="text-black">
            {user.name ?? user.email}
          </option>
        ))}
      </select>

      <select
        name="assigneeId"
        defaultValue={currentFilters.assigneeId ?? ''}
        className="border border-white/15 bg-black/40 px-3 py-2 text-sm text-white outline-none"
      >
        <option value="" className="text-black">
          전체 담당자
        </option>
        {users.map((user) => (
          <option key={user.id} value={user.id} className="text-black">
            {user.name ?? user.email}
          </option>
        ))}
      </select>

      <button
        type="submit"
        className="border border-[#d4001f] bg-[#d4001f] px-4 py-2 text-sm font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#f20d30]"
      >
        Apply
      </button>
    </form>
  )
}
