import { Ear, MessagesSquare, Mic } from "lucide-react";
import type { PropsWithChildren, ReactNode } from "react";

import { Logo } from "@/components/Logo";

const POINTS = [
  { icon: MessagesSquare, text: "Talk out loud with a patient teacher, at your level." },
  { icon: Mic, text: "See exactly which sounds to fix, with a score for each line." },
  { icon: Ear, text: "Listen, shadow and write a little every day." },
];

export function AuthLayout({ title, subtitle, children, footer }: PropsWithChildren<{ title: string; subtitle: string; footer: ReactNode }>) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col">
        <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-white/5" />
        <div aria-hidden className="absolute -bottom-32 -left-16 size-96 rounded-full bg-sun/15" />
        <span className="relative inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight">
          <span className="grid size-8 place-items-center rounded-[9px] bg-white/15">
            <span className="size-3 rounded-full bg-sun" />
          </span>
          FluentPilot
        </span>
        <div className="relative mt-auto max-w-md">
          <h2 className="font-display text-4xl font-semibold leading-[1.1] xl:text-5xl">
            Speak English
            <br />
            with <span className="text-sun">confidence</span>.
          </h2>
          <ul className="mt-8 flex flex-col gap-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-[15px] text-primary-foreground/90">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10">
                  <Icon className="size-4" />
                </span>
                <span className="pt-1">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-8 sm:px-10">
        <Logo className="lg:hidden" />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-sm text-muted-foreground">{footer}</p>
        </div>
      </main>
    </div>
  );
}
