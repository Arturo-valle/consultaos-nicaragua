import * as React from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

type Ctx = { open: boolean; setOpen: (open: boolean) => void };
const DialogContext = React.createContext<Ctx | null>(null);

export function Dialog({ children, open, onOpenChange }: { children: React.ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const [state, setState] = React.useState(false);
  const isOpen = open ?? state;
  const setOpen = (v: boolean) => { setState(v); onOpenChange?.(v); };
  return <DialogContext.Provider value={{ open: isOpen, setOpen }}>{children}</DialogContext.Provider>;
}

export function DialogTrigger({ children }: { asChild?: boolean; children: React.ReactElement }) {
  const ctx = React.useContext(DialogContext);
  return React.cloneElement(children as React.ReactElement<any>, { onClick: () => ctx?.setOpen(true) });
}

export function DialogContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const ctx = React.useContext(DialogContext);
  const overlayRef = React.useRef<HTMLDivElement>(null);

  // Escape to close
  React.useEffect(() => {
    if (!ctx?.open) return;
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") ctx.setOpen(false); };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [ctx?.open, ctx]);

  // Focus trap
  React.useEffect(() => {
    if (!ctx?.open || !overlayRef.current) return;
    const container = overlayRef.current.querySelector("[data-dialog-content]") as HTMLElement;
    if (!container) return;
    const focusable = container.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length > 0) focusable[0].focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [ctx?.open]);

  if (!ctx?.open) return null;

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={e => { if (e.target === overlayRef.current) ctx.setOpen(false); }}
      role="dialog" aria-modal="true" aria-labelledby="dialog-title"
    >
      <div data-dialog-content className={cn("relative w-full max-w-lg rounded-2xl bg-background p-6 shadow-2xl", className)} {...props}>
        <Button variant="ghost" size="icon" className="absolute right-3 top-3" onClick={() => ctx.setOpen(false)} aria-label="Cerrar"><X /></Button>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) { return <div className={cn("mb-4 space-y-1.5", className)} {...props} />; }
export function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) { return <h2 id="dialog-title" className={cn("font-heading text-xl font-semibold", className)} {...props} />; }
export function DialogDescription({ className, ...props }: React.ComponentProps<"p">) { return <p className={cn("text-sm text-muted-foreground", className)} {...props} />; }
export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) { return <div className={cn("mt-6 flex justify-end gap-2", className)} {...props} />; }
