import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Button({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-none border border-[#d4001f] bg-[#d4001f] px-4 py-2 text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-[0_0_24px_rgba(212,0,31,0.18)] hover:bg-[#f20d30] hover:shadow-[0_0_28px_rgba(212,0,31,0.28)] disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
