import * as React from "react";
import { cn } from "@/lib/utils";

type Ctx = { value: string; setValue: (v: string) => void };
const TabsContext = React.createContext<Ctx | null>(null);
export function Tabs({ defaultValue, value, onValueChange, className, children, ...props }: React.ComponentProps<"div"> & { defaultValue?: string; value?: string; onValueChange?: (value: string) => void }) {
  const [internal, setInternal] = React.useState(defaultValue ?? "");
  const current = value ?? internal;
  const setValue = (v: string) => { setInternal(v); onValueChange?.(v); };
  return <TabsContext.Provider value={{ value: current, setValue }}><div className={cn("w-full", className)} {...props}>{children}</div></TabsContext.Provider>;
}
export function TabsList({ className, ...props }: React.ComponentProps<"div">) { return <div className={cn("inline-flex h-11 items-center justify-center rounded-xl bg-muted p-1 text-muted-foreground", className)} {...props} />; }
export function TabsTrigger({ value, className, ...props }: React.ComponentProps<"button"> & { value: string }) {
  const ctx = React.useContext(TabsContext); const active = ctx?.value === value;
  return <button type="button" onClick={() => ctx?.setValue(value)} className={cn("inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-all", active && "bg-background text-foreground shadow-sm", className)} {...props} />;
}
export function TabsContent({ value, className, ...props }: React.ComponentProps<"div"> & { value: string }) {
  const ctx = React.useContext(TabsContext); if (ctx?.value !== value) return null;
  return <div className={cn("mt-4", className)} {...props} />;
}
