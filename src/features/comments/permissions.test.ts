import { describe, expect, it } from 'vitest'
import { canManageComment } from './permissions'

describe('comment permissions', () => {
  const comment = {
    authorId: 'author-1',
  }

  it('allows the author to manage a comment', () => {
    expect(canManageComment({ id: 'author-1' }, comment)).toBe(true)
  })

  it('rejects unrelated users from managing a comment', () => {
    expect(canManageComment({ id: 'other-user' }, comment)).toBe(false)
  })
})
