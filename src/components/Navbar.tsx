import { AnimatePresence, motion } from 'framer-motion'
import { Clock, CodeXml, Menu, Moon, Sun, X } from 'lucide-react'
import { useRef, useState, type KeyboardEvent } from 'react'
import type { Mode } from '../hooks/useTheme'
import { profile } from '../data/portfolio'
const links = [['trail', 'About'], ['gear', 'Skills'], ['camps', 'Projects'], ['miles', 'Contests'], ['horizon', 'Goals'], ['contact', 'Contact']]
type P = { mode: Mode; auto: boolean; toggle: () => void; toggleAuto: () => void }
export default function Navbar({ mode, auto, toggle, toggleAuto }: P) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || !menuOpen) return
    setMenuOpen(false)
    menuButton.current?.focus()
  }

  return (
    <nav aria-label="Primary" onKeyDown={closeOnEscape} className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-bg/95" style={{ paddingTop: 'env(safe-area-inset-top,0px)' }}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 md:gap-3 md:px-6 lg:px-10">
        <a href="#base" onClick={() => setMenuOpen(false)} aria-label={`${profile.name}, ${profile.role}`} className="mr-auto flex items-center gap-2.5 whitespace-nowrap">
          <CodeXml size={18} aria-hidden="true" className="hidden text-acc min-[360px]:block" />
          <span className="grid gap-0.5">
            <span className="text-sm font-bold leading-none tracking-tight">
              <span className="min-[440px]:hidden">{profile.shortName}</span>
              <span className="hidden min-[440px]:inline">{profile.name}</span>
            </span>
            <span className="text-[11px] font-medium leading-tight text-mute">{profile.role}</span>
          </span>
        </a>
        <button ref={menuButton} type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="primary-sections" aria-label={menuOpen ? 'Close section menu' : 'Open section menu'} className="rounded-full border border-ink/15 bg-bg/70 p-2 md:hidden">
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
        <ul id="primary-sections" className={`${menuOpen ? 'grid' : 'hidden'} absolute inset-x-0 top-full grid-cols-2 gap-2 border-b border-ink/15 bg-bg p-3 shadow-lg md:static md:flex md:gap-3 md:border-0 md:bg-transparent md:p-0 md:shadow-none lg:gap-5`}>
          {links.map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-mute hover:text-acc md:p-0">{label}</a></li>)}
        </ul>
        <button onClick={toggleAuto} aria-pressed={auto} title="Switch theme automatically by local time" className={`flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold ${auto ? 'border-acc text-acc' : 'border-ink/15'}`}><Clock size={14} />Auto</button>
        <button onClick={toggle} aria-label={`Switch to ${mode === 'day' ? 'night' : 'day'} mode`} className="flex items-center gap-2 rounded-full border border-ink/15 bg-bg/70 px-3 py-2 text-sm font-semibold hover:border-acc md:px-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={mode} initial={{ rotate: -80, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 80, opacity: 0 }} transition={{ duration: 0.2 }}>
              {mode === 'day' ? <Moon size={16} /> : <Sun size={16} />}
            </motion.span>
          </AnimatePresence>
          {mode === 'day' ? 'Night' : 'Day'}
        </button>
      </div>
    </nav>
  )
}
