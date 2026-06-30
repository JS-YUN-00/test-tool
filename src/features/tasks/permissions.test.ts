import { describe, expect, it } from 'vitest'
import { canDeleteTask, canEditTask } from './permissions'

describe('task permissions', () => {
  const task = {
    authorId: 'author-1',
    assigneeId: 'assignee-1',
  }

  it('allows the author to edit a task', () => {
    expect(canEditTask({ id: 'author-1' }, task)).toBe(true)
  })

  it('allows the assignee to edit a task', () => {
    expect(canEditTask({ id: 'assignee-1' }, task)).toBe(true)
  })

  it('rejects unrelated users from editing a task', () => {
    expect(canEditTask({ id: 'other-user' }, task)).toBe(false)
  })

  it('allows only the author to delete a task', () => {
    expect(canDeleteTask({ id: 'author-1' }, task)).toBe(true)
    expect(canDeleteTask({ id: 'assignee-1' }, task)).toBe(false)
  })
})
