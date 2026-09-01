import type { Config } from "tailwindcss";

/**
 * Audio AI 2.0 — design tokens.
 *
 * Two vocabularies resolve onto one palette:
 *
 *   1. Named studio tokens (ink / paper / mist / graphite / amber) used by the
 *      marketing site, dashboard shell and editor chrome.
 *   2. Generic shadcn-style semantic tokens (background / card / border /
 *      muted-foreground) used by every tool page.
 *
 * Both read from CSS variables declared in app/globals.css, so a single set
 * of variables drives light and dark mode across the whole app.
 *
 * Tailwind's built-in `orange`, `emerald`, `red`, `zinc`, `stone` and `slate`
 * ramps are deliberately REDEFINED here. The tool pages were authored against
 * raw Tailwind palette classes, and overriding the ramps re-skins all 19 of
 * them without editing a single page — the alternative was 600+ hand edits
 * across files whose processing logic must not be disturbed.
 */

/** HSL variable reference that keeps `/opacity` modifiers working. */
const v = (name: string) => `hsl(var(${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ------------------------------------------------------------------
        // Base surfaces
        // ------------------------------------------------------------------
        ink: {
          DEFAULT: "#07080D",
          soft: "#0A0C13",
          surface: "#10131D",
          raised: "#171B28",
          border: "#242939",
        },
        paper: {
          DEFAULT: "#FBFBFD",
          soft: "#F3F4F8",
          surface: "#FFFFFF",
          raised: "#EEEFF5",
          border: "#E2E4EE",
        },

        // ------------------------------------------------------------------
        // Text
        // ------------------------------------------------------------------
        mist: {
          DEFAULT: "#E8EBF4",
          muted: "#959DB5",
          faint: "#666E86",
        },
        graphite: {
          DEFAULT: "#0E111C",
          muted: "#545B72",
          faint: "#848BA1",
        },

        // ------------------------------------------------------------------
        // Brand accents
        //
        // `amber` is the historical class name for the studio accent — now an
        // electric lime. It flips value between themes so `text-amber` stays
        // legible on paper AND on ink: a deep olive-lime on paper, the
        // full-strength neon on ink. A single flat lime reads at roughly
        // 1.4:1 on paper, which fails at every text size.
        // ------------------------------------------------------------------
        amber: {
          DEFAULT: v("--brand"),
          soft: v("--brand-soft"),
          strong: v("--brand-strong"),
          deep: v("--brand-deep"),
        },
        teal: {
          DEFAULT: v("--signal"),
          soft: v("--signal-soft"),
          strong: v("--signal-strong"),
        },
        coral: {
          DEFAULT: v("--alert"),
          soft: v("--alert-soft"),
        },
        iris: {
          DEFAULT: v("--iris"),
          soft: v("--iris-soft"),
        },

        // ------------------------------------------------------------------
        // Semantic aliases
        // ------------------------------------------------------------------
        background: v("--background"),
        foreground: v("--foreground"),
        card: {
          DEFAULT: v("--card"),
          foreground: v("--card-foreground"),
        },
        muted: {
          DEFAULT: v("--muted"),
          foreground: v("--muted-foreground"),
        },
        primary: {
          DEFAULT: v("--primary"),
          foreground: v("--primary-foreground"),
        },
        secondary: {
          DEFAULT: v("--secondary"),
          foreground: v("--secondary-foreground"),
        },
        accent: {
          DEFAULT: v("--accent"),
          foreground: v("--accent-foreground"),
        },
        destructive: {
          DEFAULT: v("--destructive"),
          foreground: v("--destructive-foreground"),
        },
        border: v("--border"),
        input: v("--input"),
        ring: v("--ring"),

        // ------------------------------------------------------------------
        // Redefined Tailwind ramps (see file header)
        // ------------------------------------------------------------------
        orange: {
          50: "#F7FEE9",
          100: "#ECFCC6",
          200: "#DAF98F",
          300: "#C4F14F",
          350: "#B6E62F",
          400: v("--brand-soft"),
          500: v("--brand-fill"),
          600: v("--brand-fill-strong"),
          700: "#4E7003",
          800: "#3E580A",
          900: "#344A0E",
          950: "#182703",
        },
        emerald: {
          50: "#ECFBF6",
          100: "#D2F6EB",
          200: "#A6ECD9",
          300: "#6FDCC2",
          400: v("--signal"),
          500: v("--signal-strong"),
          600: v("--signal-strong"),
          700: "#0B6D5F",
          800: "#0B564C",
          900: "#0B473F",
          950: "#032A25",
        },
        red: {
          50: "#FEF2F3",
          100: "#FEE2E4",
          200: "#FECACE",
          300: "#FCA5AC",
          400: v("--alert-soft"),
          500: v("--alert"),
          600: v("--alert"),
          700: "#B0292F",
          800: "#92272C",
          900: "#7A252A",
          950: "#430E11",
        },
        zinc: {
          50: "#F7F8FB",
          100: "#EEEFF5",
          200: "#E2E4EE",
          300: "#C9CDDC",
          400: "#959DB5",
          500: "#6E7690",
          600: "#545B72",
          700: "#3A4054",
          800: "#242939",
          900: "#10131D",
          950: "#07080D",
        },
        stone: {
          50: "#FBFBFD",
          100: "#F3F4F8",
          200: "#E2E4EE",
          300: "#C9CDDC",
          400: "#959DB5",
          500: "#6E7690",
          600: "#545B72",
          700: "#3A4054",
          800: "#242939",
          900: "#10131D",
          950: "#07080D",
        },
        slate: {
          50: "#F7F8FB",
          100: "#EEEFF5",
          200: "#E2E4EE",
          300: "#C9CDDC",
          400: "#959DB5",
          500: "#6E7690",
          600: "#545B72",
          700: "#3A4054",
          800: "#242939",
          900: "#10131D",
          950: "#07080D",
        },
      },

      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },

      letterSpacing: {
        tightest: "-0.055em",
        wider2: "0.16em",
        widest2: "0.24em",
      },

      borderRadius: {
        xl2: "1.25rem",
        "4xl": "1.75rem",
        "5xl": "2.25rem",
      },

      boxShadow: {
        studio: "0 1px 2px rgba(9,11,20,0.04), 0 8px 24px -12px rgba(9,11,20,0.14)",
        "studio-lg":
          "0 1px 2px rgba(9,11,20,0.05), 0 24px 60px -24px rgba(9,11,20,0.22)",
        "studio-xl":
          "0 2px 4px rgba(9,11,20,0.06), 0 44px 100px -40px rgba(9,11,20,0.32)",
        glow: "0 0 0 1px hsl(var(--brand) / 0.20), 0 14px 40px -14px hsl(var(--brand) / 0.55)",
        "glow-sm": "0 8px 26px -10px hsl(var(--brand) / 0.5)",
        "inner-hairline": "inset 0 1px 0 0 hsl(0 0% 100% / 0.06)",
      },

      backgroundImage: {
        "glow-amber":
          "radial-gradient(60% 60% at 50% 40%, hsl(var(--brand) / 0.20) 0%, transparent 70%)",
        "glow-teal":
          "radial-gradient(60% 60% at 50% 40%, hsl(var(--signal) / 0.16) 0%, transparent 70%)",
        "brand-sweep":
          "linear-gradient(100deg, hsl(var(--brand)) 0%, hsl(var(--brand-soft)) 42%, hsl(var(--iris)) 100%)",
        "grid-studio":
          "linear-gradient(to right, hsl(var(--hairline) / 1) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--hairline) / 1) 1px, transparent 1px)",
      },

      backgroundSize: {
        grid: "56px 56px",
        "grid-sm": "28px 28px",
      },

      transitionTimingFunction: {
        studio: "cubic-bezier(0.16, 1, 0.3, 1)",
        snap: "cubic-bezier(0.22, 1.2, 0.36, 1)",
      },

      keyframes: {
        "waveform-breathe": {
          "0%, 100%": { transform: "scaleY(0.4)" },
          "50%": { transform: "scaleY(1)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drift: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-120%) skewX(-12deg)" },
          "100%": { transform: "translateX(320%) skewX(-12deg)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.92)", opacity: "0.55" },
          "70%": { transform: "scale(1.25)", opacity: "0" },
          "100%": { transform: "scale(1.25)", opacity: "0" },
        },
        aurora: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "33%": { transform: "translate3d(4%, -3%, 0) scale(1.08)" },
          "66%": { transform: "translate3d(-3%, 3%, 0) scale(0.95)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(400%)" },
        },
      },

      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        waveform:
          "waveform-breathe 1.1s cubic-bezier(0.16, 1, 0.3, 1) infinite",
        drift: "drift 6s ease-in-out infinite",
        shimmer: "shimmer 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite",
        marquee: "marquee 34s linear infinite",
        "pulse-ring": "pulse-ring 2.8s cubic-bezier(0.16, 1, 0.3, 1) infinite",
        aurora: "aurora 26s ease-in-out infinite",
        scan: "scan 5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
