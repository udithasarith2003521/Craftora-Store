import type { Config } from 'tailwindcss';

/**
 * Craftora design tokens.
 * Every colour resolves to a CSS variable defined in src/app/globals.css
 * (stored as "R G B" channels so Tailwind opacity modifiers like /40 work).
 * To retheme the whole site, edit the :root block in globals.css only.
 */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          0: token('bg-0'),
          1: token('bg-1'),
          2: token('bg-2'),
          3: token('bg-3'),
        },
        lime: {
          DEFAULT: token('lime'),
          acid: token('lime'),
          soft: token('lime-soft'),
          dim: 'rgb(var(--lime) / 0.12)',
          glow: 'rgb(var(--lime) / 0.35)',
        },
        txt: {
          0: token('txt-0'),
          1: token('txt-1'),
          2: token('txt-2'),
        },
        line: {
          DEFAULT: 'rgb(var(--line) / 0.08)',
          strong: 'rgb(var(--line) / 0.16)',
          lime: 'rgb(var(--lime) / 0.4)',
        },
        danger: token('danger'),
        warning: token('warning'),
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
        panel: 'var(--radius-2xl)',
        pill: '999px',
      },
      letterSpacing: {
        tightest: '-0.045em',
        display: '-0.035em',
      },
      boxShadow: {
        'lime-sm': '0 0 16px rgb(var(--lime) / 0.2)',
        'lime-md': '0 0 28px rgb(var(--lime) / 0.3)',
        'lime-lg': '0 0 48px rgb(var(--lime) / 0.4)',
        'glass-dark': '0 16px 48px rgb(0 0 0 / 0.75)',
        'inner-glass': 'inset 0 1px 0 rgb(var(--line) / 0.06), inset 0 -1px 0 rgb(0 0 0 / 0.4)',
        lift: '0 30px 60px -20px rgb(0 0 0 / 0.9), 0 0 0 1px rgb(var(--line) / 0.06)',
      },
      backgroundImage: {
        'lime-gradient': 'linear-gradient(135deg, rgb(var(--lime)) 0%, rgb(var(--lime-soft)) 100%)',
        'lime-radial':
          'radial-gradient(circle at 50% 50%, rgb(var(--lime) / 0.16) 0%, transparent 70%)',
        'lime-top-glow':
          'radial-gradient(ellipse 75% 50% at 50% 0%, rgb(var(--lime) / 0.14) 0%, transparent 75%)',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translate3d(0,0,0)' },
          to: { transform: 'translate3d(-50%,0,0)' },
        },
      },
      animation: {
        marquee: 'marquee var(--marquee-duration, 40s) linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
