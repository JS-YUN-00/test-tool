import { describe, expect, it } from 'vitest'
import { createTaskSchema, taskStatusSchema, updateTaskSchema } from './validation'

describe('taskStatusSchema', () => {
  it('accepts supported task statuses', () => {
    expect(taskStatusSchema.safeParse('WAITING').success).toBe(true)
    expect(taskStatusSchema.safeParse('IN_PROGRESS').success).toBe(true)
    expect(taskStatusSchema.safeParse('DONE').success).toBe(true)
  })

  it('rejects unsupported task statuses', () => {
    expect(taskStatusSchema.safeParse('BLOCKED').success).toBe(false)
  })
})

describe('createTaskSchema', () => {
  it('accepts a valid task payload and trims the title', () => {
    const result = createTaskSchema.safeParse({
      title: '  Follow up with client  ',
      description: 'Prepare the next update.',
      assigneeId: 'user-1',
    })

    expect(result.success).toBe(true)
    if (!result.success) {
      throw new Error('Expected schema to parse valid task payload')
    }

    expect(result.data.title).toBe('Follow up with client')
  })

  it('rejects a blank title after trimming', () => {
    const result = createTaskSchema.safeParse({
      title: '   ',
      assigneeId: 'user-1',
    })

    expect(result.success).toBe(false)
  })

  it('rejects titles longer than 100 characters', () => {
    const result = createTaskSchema.safeParse({
      title: 'a'.repeat(101),
      assigneeId: 'user-1',
    })

    expect(result.success).toBe(false)
  })

  it('rejects descriptions longer than 2000 characters', () => {
    const result = createTaskSchema.safeParse({
      title: 'Valid title',
      description: 'a'.repeat(2001),
      assigneeId: 'user-1',
    })

    expect(result.success).toBe(false)
  })

  it('requires an assignee id', () => {
    const result = createTaskSchema.safeParse({
      title: 'Valid title',
      assigneeId: '',
    })

    expect(result.success).toBe(false)
  })
})

describe('updateTaskSchema', () => {
  it('requires a supported status', () => {
    const result = updateTaskSchema.safeParse({
      title: 'Valid title',
      assigneeId: 'user-1',
      status: 'IN_PROGRESS',
    })

    expect(result.success).toBe(true)
  })

  it('rejects an unsupported status', () => {
    const result = updateTaskSchema.safeParse({
      title: 'Valid title',
      assigneeId: 'user-1',
      status: 'BLOCKED',
    })

    expect(result.success).toBe(false)
  })
})
