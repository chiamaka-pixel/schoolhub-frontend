/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0c0c0d',
          2: '#18181b',
          3: '#2a2a30',
          mute: '#a8a29c',
        },
        paper: '#f3f0ec',
        line: '#e3ded7',
        red: {
          DEFAULT: '#d1182b',
          dark: '#a30f20',
        },
        tint: '#fbe8ea',
        muted: '#5f5a55',
        tx: '#141416',
      },
      fontFamily: {
        sans: ['Instrument Sans', 'system-ui', 'sans-serif'],
        display: ['Bricolage Grotesque', 'Instrument Sans', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        btn: '10px',
        panel: '12px',
        card: '14px',
        hero: '18px',
      },
    },
  },
};
