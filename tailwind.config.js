const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: c('bg'), bg2: c('bg2'), ink: c('ink'), mute: c('mute'), acc: c('acc'), acc2: c('acc2') },
      fontFamily: { display: ['Georgia', 'Times New Roman', 'serif'] },
    },
  },
  plugins: [],
}
