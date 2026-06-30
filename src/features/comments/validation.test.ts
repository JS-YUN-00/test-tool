import { describe, expect, it } from 'vitest'
import { commentSchema } from './validation'

describe('commentSchema', () => {
  it('accepts a valid comment body and trims it', () => {
    const result = commentSchema.safeParse({
      body: '  Please update the estimate.  ',
    })

    expect(result.success).toBe(true)
    if (!result.success) {
      throw new Error('Expected schema to parse valid comment payload')
    }

    expect(result.data.body).toBe('Please update the estimate.')
  })

  it('rejects a blank body after trimming', () => {
    const result = commentSchema.safeParse({
      body: '   ',
    })

    expect(result.success).toBe(false)
  })

  it('rejects bodies longer than 1000 characters', () => {
    const result = commentSchema.safeParse({
      body: 'a'.repeat(1001),
    })

    expect(result.success).toBe(false)
  })
})
