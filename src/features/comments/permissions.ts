type CommentActor = {
  id: string
}

type CommentPermissionTarget = {
  authorId: string
}

export function canManageComment(actor: CommentActor, comment: CommentPermissionTarget) {
  return actor.id === comment.authorId
}
