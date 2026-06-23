import * as React from 'react'
import { cn } from '@/lib/utils'
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(({ className, ...props }, ref) => <textarea ref={ref} className={cn('min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#0E7C6B] focus:ring-2 focus:ring-[#0E7C6B]/15 disabled:opacity-50', className)} {...props} />)
Textarea.displayName = 'Textarea'
