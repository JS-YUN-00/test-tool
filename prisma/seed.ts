import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10)

  await prisma.$transaction(async (tx) => {
    const demoOwner = await tx.user.upsert({
      where: { email: 'demo@example.com' },
      update: { name: 'Demo Owner', passwordHash },
      create: { email: 'demo@example.com', name: 'Demo Owner', passwordHash },
    })

    const demoAssignee = await tx.user.upsert({
      where: { email: 'worker@example.com' },
      update: { name: 'Second Worker', passwordHash },
      create: { email: 'worker@example.com', name: 'Second Worker', passwordHash },
    })

    const sampleTask = await tx.task.upsert({
      where: { id: 'seed-task-1' },
      update: {
        title: 'Prepare onboarding checklist',
        description: 'Draft the first task workflow for the demo workspace.',
        status: 'WAITING',
        authorId: demoOwner.id,
        assigneeId: demoAssignee.id,
      },
      create: {
        id: 'seed-task-1',
        title: 'Prepare onboarding checklist',
        description: 'Draft the first task workflow for the demo workspace.',
        status: 'WAITING',
        authorId: demoOwner.id,
        assigneeId: demoAssignee.id,
      },
    })

    await tx.comment.upsert({
      where: { id: 'seed-comment-1' },
      update: {
        body: 'I can take this task and start with the initial checklist.',
        taskId: sampleTask.id,
        authorId: demoOwner.id,
      },
      create: {
        id: 'seed-comment-1',
        body: 'I can take this task and start with the initial checklist.',
        taskId: sampleTask.id,
        authorId: demoOwner.id,
      },
    })
  })

  console.log('Seeded demo users, sample task, and sample comment.')
  console.log('owner: demo@example.com / password123')
  console.log('assignee: worker@example.com / password123')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
