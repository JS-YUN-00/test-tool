import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'w-full rounded-none border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#d4001f] focus:bg-white/8 focus:outline-none focus:ring-0',
        className,
      )}
      {...props}
    />
  )
}
