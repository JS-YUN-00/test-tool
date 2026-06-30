import { deleteComment, updateComment } from '../actions'
import { CommentForm } from './CommentForm'

type CommentItem = {
  id: string
  body: string
  authorId: string
  createdAt: Date
  author: {
    id: string
    email: string
    name: string | null
  }
}

export function CommentList({
  comments,
  currentUserId,
}: {
  comments: CommentItem[]
  currentUserId: string
}) {
  if (!comments.length) {
    return <p className="text-sm text-gray-500">아직 댓글이 없습니다.</p>
  }

  return (
    <ul className="space-y-4">
      {comments.map((comment) => {
        const canManage = currentUserId === comment.authorId

        return (
          <li key={comment.id} className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-3 text-sm text-gray-500">
              <span>{comment.author.name ?? comment.author.email}</span>
              <span>{comment.createdAt.toLocaleString('ko-KR')}</span>
            </div>

            {canManage ? (
              <div className="space-y-3">
                <CommentForm
                  action={updateComment.bind(null, comment.id)}
                  defaultValue={comment.body}
                  submitLabel="댓글 수정"
                />
                <form action={deleteComment.bind(null, comment.id)}>
                  <button type="submit" className="text-sm font-medium text-red-600 hover:underline">
                    댓글 삭제
                  </button>
                </form>
              </div>
            ) : (
              <p className="whitespace-pre-wrap text-sm text-gray-800">{comment.body}</p>
            )}
          </li>
        )
      })}
    </ul>
  )
}
