import * as React from 'react'
import { cn } from '@/lib/utils'

type Ctx = { open: boolean; setOpen: (v: boolean) => void }
const DropdownCtx = React.createContext<Ctx | null>(null)

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  // Close on click outside
  React.useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // Close on Escape
  React.useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open]);

  return (
    <DropdownCtx.Provider value={{ open, setOpen }}>
      <div ref={ref} className="relative inline-block">{children}</div>
    </DropdownCtx.Provider>
  );
}

export function DropdownMenuTrigger({ children }: { children: React.ReactElement<{ onClick?: React.MouseEventHandler }> }) {
  const ctx = React.useContext(DropdownCtx)!;
  return React.cloneElement(children, {
    onClick: (e: React.MouseEvent) => { children.props.onClick?.(e); ctx.setOpen(!ctx.open); },
    'aria-expanded': String(ctx.open),
    'aria-haspopup': 'menu' as const,
  } as any);
}

export function DropdownMenuContent({ className, ...props }: React.ComponentProps<'div'>) {
  const ctx = React.useContext(DropdownCtx)!;
  if (!ctx.open) return null;
  return (
    <div role="menu" className={cn('absolute right-0 z-50 mt-2 min-w-48 rounded-xl border bg-white p-1 shadow-lg', className)} {...props} />
  );
}

export function DropdownMenuItem({ className, ...props }: React.ComponentProps<'button'>) {
  const ctx = React.useContext(DropdownCtx);
  return (
    <button type="button" role="menuitem"
      className={cn('flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100', className)}
      onClick={e => { props.onClick?.(e); ctx?.setOpen(false); }}
      {...props}
    />
  );
}

export function DropdownMenuLabel({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('px-3 py-2 text-sm font-semibold', className)} {...props} />;
}

export function DropdownMenuSeparator() {
  return <div className="my-1 h-px bg-slate-100" role="separator" />;
}
