import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/features/users/queries'
import { logout } from '@/features/auth/actions'
import { Button } from '@/components/ui/Button'

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen">
      <nav className="border-b border-white/10 bg-black/55 px-6 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-8 text-sm text-white/72">
            <Link href="/dashboard" className="font-semibold uppercase tracking-[0.2em] hover:text-white">
              Tasks
            </Link>
            <Link href="/tasks/new" className="font-semibold uppercase tracking-[0.2em] hover:text-white">
              New Task
            </Link>
            <Link href="/settings" className="font-semibold uppercase tracking-[0.2em] hover:text-white">
              Settings
            </Link>
          </div>
          <form action={logout}>
            <Button className="border-white/15 bg-white/5 text-white hover:bg-white/10">Log Out</Button>
          </form>
        </div>
      </nav>
      {children}
    </div>
  )
}
