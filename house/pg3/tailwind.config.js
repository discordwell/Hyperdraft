/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // ─── Lab stack (HD-CRIT-001) ─────────────────────────────────────
        // Instrument Serif (display) + Geist (body) + Geist Mono (telemetry).
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Fraunces', 'ui-serif', 'Georgia', 'serif'],
        display: ['"Instrument Serif"', 'Fraunces', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"Geist Mono"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        'card-name': ['Cinzel', 'serif'],
        'card-text': ['Inter', 'sans-serif'],
      },
      colors: {
        // ─── Lab palette (HD-PAL-01) ─────────────────────────────────────
        // Paper + ink + sodium accent. Hex approximations of the OKLCH
        // tokens in src/styles/lab.css (those are the source of truth; the
        // hex here is what Tailwind needs to compose with alpha utilities).
        //
        // The `brand` namespace keeps its names so every existing utility
        // (bg-brand-ink, text-brand-cream, border-brand-foil/40) keeps
        // working — the values just pivot.
        brand: {
          // canvas + surfaces → paper triad
          ink: '#f5efe0',          // outermost canvas → paper
          obsidian: '#f5efe0',     // primary surface → paper
          velvet: '#ece5d2',       // raised surface → paper-2
          shelf: '#ece5d2',        // tile / card surface → paper-2
          glass: '#ddd3bc',        // hover / focus surface → paper-3
          mist: '#d2cdc0',         // hairline → rule-2
          hairline: '#bdb8ab',     // stronger border → rule
          // foil → sodium accent
          foil: '#de8c41',
          'foil-bright': '#ee9f56',
          'foil-deep': '#9d5d24',
          'foil-shadow': '#6c3f17',
          // sheen → plasma (cool blue secondary accent)
          sheen: '#5e84cf',
          'sheen-deep': '#3d68bd',
          'sheen-glow': '#8aa6df',
          // type → ink triad
          cream: '#1c1f2a',        // body type → ink
          parchment: '#4e525c',    // slightly muted body → ink-2
          chalk: '#7f8189',        // secondary text → ink-3
          dust: '#7f8189',         // tertiary → ink-3
          // semantic states
          ember: '#c64f3e',        // halt
          spore: '#a5c544',        // acid
          violet: '#5e84cf',       // → plasma (no separate violet in lab)
        },
        // ─── Older boards' colors (MTG, the Gatherer, Yu-Gi-Oh!) ───
        // Game UI colors
        'game-bg': '#1a1a2e',
        'game-surface': '#16213e',
        'game-accent': '#e94560',
        'game-gold': '#f5a623',
        // Sketch card colors
        'card-parchment': '#f5f0e6',
        // Color identity accents
        'card-white': '#f9e4a8',
        'card-blue': '#6b9bc4',
        'card-black': '#4a4a4a',
        'card-red': '#d4694a',
        'card-green': '#5d8c5a',
        'card-gold': '#c4a446',
        'card-colorless': '#9e9e9e',
        'card-land': '#a89984',
        // Yu-Gi-Oh! theme colors
        'ygo-dark': '#0a0e1a',
        'ygo-gold': '#d4a843',
        'ygo-gold-bright': '#f5d478',
        'ygo-gold-dim': '#8b7230',
        'ygo-purple': '#7c3aed',
      },
      boxShadow: {
        'brand-foil': '0 0 0 1px rgba(203,161,78,0.35), 0 14px 32px -8px rgba(203,161,78,0.18)',
        'brand-foil-strong':
          '0 0 0 1px rgba(233,200,118,0.65), 0 18px 42px -6px rgba(233,200,118,0.3), inset 0 1px 0 rgba(255,243,205,0.08)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pkm-glow': 'pkm-glow 2s ease-in-out infinite alternate',
        'ygo-lp-flash': 'ygo-lp-flash 0.6s ease-in-out',
      },
      keyframes: {
        'pkm-glow': {
          '0%': { boxShadow: '0 0 8px var(--pkm-glow-color, #4CAF50)' },
          '100%': { boxShadow: '0 0 16px var(--pkm-glow-color, #4CAF50), 0 0 32px var(--pkm-glow-color, #4CAF50)' },
        },
        'ygo-lp-flash': {
          '0%, 100%': { backgroundColor: 'transparent' },
          '50%': { backgroundColor: 'rgba(239, 68, 68, 0.3)' },
        },
      },
    },
  },
  plugins: [],
}
