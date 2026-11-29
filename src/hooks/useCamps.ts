import { useEffect, useState } from 'react'
export const CAMPS = [['trail', 'The Trail', 3450], ['gear', 'Gear', 3650], ['camps', 'Campsites', 3850], ['snowline', 'Snowline', 4000], ['miles', 'Milestones', 4050], ['horizon', 'Horizon', 4150], ['contact', 'Journey continues', 4200]] as const
// Match each elevation checkpoint to the position reached by its section link.
export function useCamps() {
  const [f, setF] = useState<number[]>(CAMPS.map((_, i) => (i + 1) / (CAMPS.length + 1)))
  useEffect(() => {
    const main = document.getElementById('main'); if (!main) return
    const calc = () => {
      const root = document.documentElement
      const max = Math.max(1, root.scrollHeight - innerHeight)
      const anchorPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
      let previous = 0
      setF(CAMPS.map(([id]) => {
        const section = document.getElementById(id)
        if (section) {
          const target = (section.getBoundingClientRect().top + scrollY - anchorPadding) / max
          previous = Math.min(1, Math.max(previous, target))
        }
        return previous
      }))
    }
    calc(); const ro = new ResizeObserver(calc); ro.observe(main); addEventListener('resize', calc)
    return () => { ro.disconnect(); removeEventListener('resize', calc) }
  }, [])
  return f
}
