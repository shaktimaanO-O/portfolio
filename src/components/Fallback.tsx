// Static SVG ridges: used when WebGL is missing, fails, or reduced motion is on.
const R = [
  { f: 'var(--m1)', h: '62%', d: 'M0 400V220l120-70 90 60 140-130 130 120 110-60 160 150 120-90 130 100 200-70v270z' },
  { f: 'var(--m2)', h: '48%', d: 'M0 400V260l160-100 120 80 170-150 150 140 140-90 170 130 130-70 160 60v140z' },
  { f: 'var(--m3)', h: '34%', d: 'M0 400V250l140-60 150 90 160-110 170 120 150-70 160 90 270-60v150z' },
  { f: 'var(--m4)', h: '20%', d: 'M0 400V200l200 80 220-110 230 120 240-90 310 60v140z' },
]
export default function Fallback() {
  return (
    <>{R.map((r, i) => (
      <svg key={i} viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full" style={{ height: r.h }} aria-hidden="true">
        <path fill={r.f} style={{ transition: 'fill .8s' }} d={r.d} />
      </svg>
    ))}</>
  )
}
