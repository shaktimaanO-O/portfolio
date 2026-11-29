import { useCallback, useEffect, useState } from 'react'
export type Mode = 'day' | 'night'
const byTime = (): Mode => { const h = new Date().getHours(); return h >= 6 && h < 18 ? 'day' : 'night' }
const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const set = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* storage unavailable */ } }

export function useTheme() {
  const [auto, setAuto] = useState(get('auto') === '1')
  const [mode, setMode] = useState<Mode>(() => {
    if (get('auto') === '1') return byTime()
    const saved = get('theme')
    if (saved === 'day' || saved === 'night') return saved
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'
  })
  useEffect(() => { document.documentElement.dataset.theme = mode }, [mode])
  useEffect(() => {
    if (!auto) return
    setMode(byTime())
    const id = setInterval(() => setMode(byTime()), 60000)
    return () => clearInterval(id)
  }, [auto])
  const toggle = useCallback(() => {
    const next: Mode = mode === 'day' ? 'night' : 'day'
    setAuto(false); set('auto', '0'); set('theme', next); setMode(next)
  }, [mode])
  const toggleAuto = useCallback(() => setAuto((a) => { set('auto', a ? '0' : '1'); return !a }), [])
  return { mode, auto, toggle, toggleAuto }
}
