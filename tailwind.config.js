const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: c('bg'), ink: c('ink'), mute: c('mute'), acc: c('acc') },
      fontFamily: { display: ['Georgia', 'Times New Roman', 'serif'] },
    },
  },
  plugins: [],
}
