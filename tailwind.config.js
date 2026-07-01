/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'hsl(0 0% 3.9%)',
        paper: 'hsl(0 0% 100%)',
        milk: 'hsl(0 0% 98%)',
        taupe: '#8a6a4b',
        bronze: '#b99367',
        line: 'hsl(0 0% 89.8%)',
        muted: 'hsl(0 0% 96.1%)',
        sidebar: '#0f0f10',
      },
      boxShadow: {
        glass: '0 4px 12px -2px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04)',
        lift: '0 10px 24px -12px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.06)',
      },
      fontFamily: {
        sans: [
          '"Wix Madefor Text"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '"Noto Sans SC"',
          'system-ui',
          'sans-serif',
        ],
      },
      keyframes: {
        heroIn: {
          '0%': { opacity: 0, transform: 'scale(.85) rotateX(10deg) translateY(14px)' },
          '100%': { opacity: 1, transform: 'scale(1) rotateX(0deg) translateY(0)' },
        },
        breatheFloat: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-8px) scale(1.012)' },
        },
        riseIn: {
          '0%': { opacity: 0, transform: 'translateY(16px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        heroIn: 'heroIn 900ms cubic-bezier(.16, 1, .3, 1) both',
        breatheFloat: 'breatheFloat 6s ease-in-out infinite',
        riseIn: 'riseIn 650ms cubic-bezier(.16, 1, .3, 1) both',
      },
    },
  },
  plugins: [],
};
