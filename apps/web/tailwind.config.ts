import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Figtree Variable"', ...defaultTheme.fontFamily.sans],
        display: ['"Bricolage Grotesque Variable"', '"Figtree Variable"', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          soft: "hsl(var(--primary-soft))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        sun: {
          DEFAULT: "hsl(var(--sun))",
          soft: "hsl(var(--sun-soft))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        xl: "calc(var(--radius) - 4px)",
        "2xl": "var(--radius)",
        "3xl": "calc(var(--radius) + 8px)",
        lg: "calc(var(--radius) - 6px)",
        md: "calc(var(--radius) - 8px)",
        sm: "calc(var(--radius) - 10px)",
      },
      boxShadow: {
        card: "0 1px 2px hsl(30 20% 20% / 0.04), 0 6px 24px -12px hsl(30 20% 20% / 0.12)",
        lift: "0 2px 4px hsl(30 20% 20% / 0.05), 0 14px 32px -14px hsl(30 20% 20% / 0.22)",
        button: "inset 0 1px 0 hsl(0 0% 100% / 0.14), 0 1px 2px hsl(163 64% 12% / 0.3)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
