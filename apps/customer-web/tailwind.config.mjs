/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0f172a',
          deep: '#0e1726',
          card: '#13203b',
          soft: '#1c2b48',
        },
        gold: {
          DEFAULT: '#b98e3b',
          light: '#dfb663',
          champagne: '#f2d59b',
          muted: '#c59b47',
          tint: '#f7f3eb',
          pill: '#f0e5cc',
          border: '#e6d7b4',
        },
        sage: {
          tint: '#f2f5f2',
          border: '#e1e8e2',
          deep: '#1d4433',
          button: '#1b3e30',
        },
        blush: {
          pill: '#f4e5e3',
          text: '#9c3b34',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Arial', 'Helvetica', 'sans-serif'],
      },
      boxShadow: {
        card: '0 22px 50px -16px rgba(14, 23, 38, 0.28)',
        soft: '0 10px 30px -14px rgba(14, 23, 38, 0.08)',
        pill: '0 2px 10px -2px rgba(14, 23, 38, 0.06)',
        badge: '0 8px 20px -4px rgba(14, 23, 38, 0.16)',
      },
      borderRadius: {
        feature: '24px',
      },
    },
  },
  plugins: [],
};
