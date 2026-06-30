import Link from 'next/link'
import { getCurrentUser } from '@/features/users/queries'
import { Button } from '@/components/ui/Button'

export default async function HomePage() {
  const user = await getCurrentUser()

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-1 items-center px-6 py-16">
      <section className="grid w-full gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/55">
            Performance Workflow
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-white md:text-7xl">
            Redline your team&apos;s execution.
          </h1>
          <p className="max-w-2xl text-base leading-8 text-white/68 md:text-lg">
            Ferrari-inspired task control for teams that want sharper focus, faster handoffs, and a
            cockpit-like dashboard for every mission-critical workflow.
          </p>

          {user ? (
            <Link href="/dashboard">
              <Button>Dashboard Enter</Button>
            </Link>
          ) : (
            <div className="flex flex-wrap gap-4">
              <Link href="/login">
                <Button>Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                  Create Account
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
          <div className="mb-8 flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.24em] text-white/45">Control Panel</span>
            <span className="h-2 w-2 rounded-full bg-[#d4001f] shadow-[0_0_16px_rgba(212,0,31,0.9)]" />
          </div>

          <div className="space-y-5">
            <div className="border border-white/10 bg-black/40 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-white/45">Velocity</p>
              <p className="mt-3 text-3xl font-semibold text-white">128 Tasks</p>
              <p className="mt-2 text-sm text-white/55">Live priority queue with high-visibility status.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/45">Progress</p>
                <p className="mt-3 text-xl font-semibold text-white">72% In Motion</p>
              </div>
              <div className="border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/45">Precision</p>
                <p className="mt-3 text-xl font-semibold text-white">14 Reviews</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
