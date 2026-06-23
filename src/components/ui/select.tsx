import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Select({ children }: { children: React.ReactNode }) { return <>{children}</>; }
export function SelectGroup({ children }: { children: React.ReactNode }) { return <>{children}</>; }
export function SelectValue({ placeholder }: { placeholder?: string }) { return <option value="">{placeholder}</option>; }
export function SelectTrigger({ className, children, ...props }: React.ComponentProps<"select">) {
  return <div className="relative"><select className={cn("h-11 w-full appearance-none rounded-xl border border-border bg-background px-3 pr-9 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25", className)} {...props}>{children}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /></div>;
}
export function SelectContent({ children }: { children: React.ReactNode }) { return <>{children}</>; }
export function SelectItem({ value, children }: { value: string; children: React.ReactNode }) { return <option value={value}>{children}</option>; }
