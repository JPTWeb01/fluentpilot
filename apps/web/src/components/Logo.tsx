import { cn } from "@/lib/utils";

/** The FluentPilot mark: a speech bubble with a sun-coloured "spoken" dot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M9 10.5A3.5 3.5 0 0 1 12.5 7h7A3.5 3.5 0 0 1 23 10.5v5a3.5 3.5 0 0 1-3.5 3.5H15l-4.2 3.6c-.6.5-1.3.1-1.3-.6V19.2A3.5 3.5 0 0 1 9 15.5z"
        fill="#fff"
      />
      <circle cx="21.5" cy="21.5" r="4" className="fill-sun stroke-primary" strokeWidth="2" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-[1.15rem] font-bold tracking-tight">
        Fluent<span className="text-primary">Pilot</span>
      </span>
    </span>
  );
}
