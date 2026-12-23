import {
  BookOpenText,
  BriefcaseBusiness,
  ChartNoAxesColumnIncreasing,
  Ear,
  Gauge,
  type LucideIcon,
  MessagesSquare,
  Mic,
  PenLine,
  Repeat2,
} from "lucide-react";

export type Tint = "pine" | "sun" | "coral" | "sky" | "plum";

export interface Activity {
  to: string;
  title: string;
  blurb: string;
  icon: LucideIcon;
  tint: Tint;
}

/** Every place to practise, described the same way wherever it's listed. */
export const ACTIVITIES = {
  practice: {
    to: "/practice",
    title: "Conversation",
    blurb: "Talk with your teacher about anything, out loud.",
    icon: MessagesSquare,
    tint: "pine",
  },
  sounds: {
    to: "/sounds",
    title: "Pronunciation",
    blurb: "Hard sounds like TH, V, R and L, scored line by line.",
    icon: Mic,
    tint: "coral",
  },
  shadowing: {
    to: "/shadowing",
    title: "Shadowing",
    blurb: "Say each line right after the teacher to copy natural rhythm.",
    icon: Repeat2,
    tint: "plum",
  },
  listening: {
    to: "/listening",
    title: "Listening",
    blurb: "Dictation and short talks to train your ear.",
    icon: Ear,
    tint: "sky",
  },
  writing: {
    to: "/writing",
    title: "Writing",
    blurb: "Write for a task and get every mistake explained simply.",
    icon: PenLine,
    tint: "sun",
  },
  words: {
    to: "/words",
    title: "Vocabulary",
    blurb: "Useful words by topic, reviewed just before you forget them.",
    icon: BookOpenText,
    tint: "pine",
  },
  interview: {
    to: "/interview",
    title: "Mock interview",
    blurb: "Answer real interview questions and get feedback.",
    icon: BriefcaseBusiness,
    tint: "sky",
  },
  placement: {
    to: "/placement",
    title: "Find your level",
    blurb: "A short test from beginner to advanced.",
    icon: Gauge,
    tint: "sun",
  },
  progress: {
    to: "/progress",
    title: "Your progress",
    blurb: "Your streak, scores over time and what to work on next.",
    icon: ChartNoAxesColumnIncreasing,
    tint: "coral",
  },
} satisfies Record<string, Activity>;

export const TINTS: Record<Tint, string> = {
  pine: "bg-primary-soft text-primary",
  sun: "bg-sun-soft text-amber-800",
  coral: "bg-rose-100 text-rose-700",
  sky: "bg-sky-100 text-sky-800",
  plum: "bg-violet-100 text-violet-800",
};
