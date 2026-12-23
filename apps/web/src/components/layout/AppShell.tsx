import { useMe } from "@fluentpilot/shared";
import {
  BookOpen,
  BriefcaseBusiness,
  ChartNoAxesColumnIncreasing,
  House,
  LogOut,
  type LucideIcon,
  MessagesSquare,
  Gauge,
} from "lucide-react";
import { type PropsWithChildren, useState } from "react";
import { Link, NavLink } from "react-router";
import { toast } from "sonner";

import { Logo, LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/learn", label: "Learn", icon: BookOpen },
  { to: "/practice", label: "Practice", icon: MessagesSquare },
  { to: "/interview", label: "Interview", icon: BriefcaseBusiness },
  { to: "/progress", label: "Progress", icon: ChartNoAxesColumnIncreasing },
];

function initialOf(name: string | null | undefined, email: string | undefined) {
  return (name?.trim() || email || "?").charAt(0).toUpperCase();
}

export function AppShell({ children }: PropsWithChildren) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const clearSession = useAuthStore((s) => s.clearSession);
  const { data: user } = useMe(!!accessToken);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLogout = () => {
    clearSession();
    setConfirmOpen(false);
    toast.success("Logged out");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="shrink-0 rounded-lg" aria-label="FluentPilot home">
            <Logo className="hidden sm:inline-flex" />
            <LogoMark className="sm:hidden" />
          </Link>
          <span className="font-display text-lg font-bold tracking-tight sm:hidden">
            Fluent<span className="text-primary">Pilot</span>
          </span>

          <nav aria-label="Main" className="ml-6 hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                    isActive && "bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary",
                  )
                }
              >
                <Icon className="size-4" strokeWidth={2.2} />
                {label}
              </NavLink>
            ))}
          </nav>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Account"
                className="ml-auto grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-button transition-transform hover:scale-105"
              >
                {initialOf(user?.full_name, user?.email)}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 max-w-[calc(100vw-2rem)]">
              <DropdownMenuLabel className="truncate">{user?.email ?? "Account"}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/placement">
                  <Gauge className="size-4" /> Level test{user?.english_level ? ` · ${user.english_level}` : ""}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/usage">
                  <ChartNoAxesColumnIncreasing className="size-4" /> Usage
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setConfirmOpen(true)}>
                <LogOut className="size-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-8 md:pb-16">{children}</main>

      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card/95 backdrop-blur-md md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-medium text-muted-foreground",
                    isActive && "text-primary",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        "grid h-7 w-12 place-items-center rounded-full transition-colors",
                        isActive && "bg-primary-soft",
                      )}
                    >
                      <Icon className="size-[18px]" strokeWidth={isActive ? 2.4 : 2} />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log out?</DialogTitle>
            <DialogDescription>You'll need to log in again to practise.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleLogout}>Log out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
