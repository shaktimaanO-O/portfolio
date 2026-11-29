import { useLayoutEffect, useState, type CSSProperties } from 'react'
import trekker from '../assets/trekker.png'

const checkpoints = [
  ['base', 'Base Camp', 3200],
  ['trail', 'The Trail', 3450],
  ['gear', 'Gear', 3650],
  ['camps', 'Campsites', 3850],
  ['snowline', 'Snowline', 4000],
  ['miles', 'Milestones', 4050],
  ['horizon', 'Horizon', 4150],
  ['summit-view', 'Summit', 4200],
] as const
const last = checkpoints.length - 1
const marked = new Set<string>(['base', 'camps', 'snowline', 'summit-view'])

export default function TrekkerRail() {
  const [position, setPosition] = useState<{ progress: number; elevation: number; sprite: number }>({
    progress: 0, elevation: checkpoints[0][2], sprite: 0,
  })

  useLayoutEffect(() => {
    const places = checkpoints.map(([id]) => document.getElementById(id))
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let frame = 0
    let offsets: number[] = []

    const draw = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      const next = offsets.findIndex(offset => offset > y)
      const upper = next < 0 ? last : Math.max(1, next)
      const lower = upper - 1
      const fraction = y >= offsets[upper] - .5 ? 1
        : Math.max(0, (y - offsets[lower]) / (offsets[upper] - offsets[lower]))
      const elevation = Math.round(checkpoints[lower][2] + fraction * (checkpoints[upper][2] - checkpoints[lower][2]))
      const progress = (lower + fraction) / last
      const sprite = motion.matches || progress === 0 || progress === 1 ? 0 : Math.floor(y / 32) % 4
      const trackProgress = motion.matches ? Math.round(progress * last) / last : progress
      setPosition(previous => previous.progress === trackProgress && previous.elevation === elevation && previous.sprite === sprite
        ? previous
        : { progress: trackProgress, elevation, sprite })
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw) }
    const measure = () => {
      const y = window.scrollY
      const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
      const max = root.scrollHeight - innerHeight
      let previous = -1
      offsets = places.map(place => {
        const target = place ? Math.min(max, place.getBoundingClientRect().top + y - padding) : previous + 1
        previous = Math.max(previous + 1, target, 0)
        return previous
      })
      schedule()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(root)
    const main = document.getElementById('main')
    if (main) observer.observe(main)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    motion.addEventListener('change', schedule)
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      motion.removeEventListener('change', schedule)
    }
  }, [])

  return (
    <aside className="trekker-rail" aria-label="Trail elevation" style={{ '--trek-progress': `${position.progress * 100}%` } as CSSProperties}>
      <div className="trekker-track">
        <div className="trekker-line" aria-hidden="true"><span /></div>
        {checkpoints.map(([id, label, elevation], index) => marked.has(id) && (
          <a key={id} className="trekker-stop" href={`#${id}`} aria-label={`Go to ${label}, ${elevation.toLocaleString('en-IN')} m`}
            title={label} style={{ '--trek-stop': `${index / last * 100}%` } as CSSProperties} />
        ))}
        <span aria-hidden="true" className="trekker-sprite" style={{ backgroundImage: `url("${trekker}")`, backgroundPositionX: `${position.sprite * 100 / 3}%` }} />
      </div>
      <span className="trekker-elevation">{position.elevation.toLocaleString('en-IN')} m</span>
    </aside>
  )
}
