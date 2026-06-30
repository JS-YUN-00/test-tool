type TaskActor = {
  id: string
}

type TaskPermissionTarget = {
  authorId: string
  assigneeId: string
}

export function canEditTask(actor: TaskActor, task: TaskPermissionTarget) {
  return actor.id === task.authorId || actor.id === task.assigneeId
}

export function canDeleteTask(actor: TaskActor, task: TaskPermissionTarget) {
  return actor.id === task.authorId
}
