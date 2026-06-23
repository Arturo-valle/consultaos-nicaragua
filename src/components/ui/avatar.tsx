import * as React from 'react'
import { cn, getInitials } from '@/lib/utils'
export function Avatar({ className, ...props }: React.ComponentProps<'div'>) { return <div className={cn('relative flex size-9 shrink-0 overflow-hidden rounded-full bg-[#0E7C6B]/10 text-[#0E7C6B]', className)} {...props} /> }
export function AvatarImage({ className, ...props }: React.ComponentProps<'img'>) { return <img className={cn('aspect-square size-full object-cover', className)} {...props} /> }
export function AvatarFallback({ className, children, ...props }: React.ComponentProps<'div'>) { return <div className={cn('flex size-full items-center justify-center rounded-full text-xs font-semibold', className)} {...props}>{typeof children === 'string' ? getInitials(children) : children}</div> }
