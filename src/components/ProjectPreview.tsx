import { useEffect, useState } from 'react'
import type { ProjectPreviewKind } from '../data/portfolio'
// Illustrative previews: they show the idea of each project, not real data or results.
const box = 'mb-4 block h-28 w-full overflow-hidden rounded-xl border border-ink/10 bg-bg2 p-3 text-left text-xs'
const cap = (t: string) => <span className="absolute bottom-1 right-2 text-[10px] uppercase tracking-wider text-mute">{t}</span>

function Grad() { // real gradient descent on loss(w) = (w - 2)^2
  const [w, setW] = useState(-3), [hist, setHist] = useState<number[]>([]), [run, setRun] = useState(false)
  const loss = (x: number) => (x - 2) ** 2
  useEffect(() => { if (!run) return; const id = setInterval(() => setW((p) => p - 0.15 * 2 * (p - 2)), 160); return () => clearInterval(id) }, [run])
  useEffect(() => { setHist((h) => [...h.slice(-29), loss(w)]) }, [w])
  const reset = () => { setRun(false); setW(-3); setHist([]) }
  const pts = hist.map((v, i) => `${(i / 29) * 180},${50 - Math.min(v, 25) * 1.9}`).join(' ')
  return (
    <button className={box + ' relative'} onPointerEnter={() => setRun(true)} onPointerLeave={reset} onClick={() => setRun(true)} onBlur={reset} aria-label="Gradient descent demo: hover or activate to run">
      <span className="font-mono">w = {w.toFixed(2)} · loss = {loss(w).toFixed(3)}</span>
      <svg viewBox="0 0 180 54" className="mt-1 h-14 w-full"><polyline points={pts} fill="none" stroke="rgb(var(--acc))" strokeWidth="2" /></svg>
      {cap('Run gradient descent')}
    </button>
  )
}
function Doc() {
  const qs = ['What is the main idea?', 'Where is the key term defined?', 'Summarise the second section.'], hl = [1, 3, 4]
  const [q, setQ] = useState(0)
  return (
    <button className={box + ' relative'} onClick={() => setQ((q + 1) % 3)} onPointerEnter={() => setQ((x) => (x + 1) % 3)} aria-label="Document Q&A demo: tap to ask the next question">
      <span className="font-semibold text-acc">Q: {qs[q]}</span>
      <span className="mt-2 grid gap-1">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-1.5 rounded transition-colors duration-300" style={{ width: `${95 - i * 9}%`, background: i === hl[q] ? 'rgb(var(--acc2))' : 'rgb(var(--ink)/.18)' }} />)}</span>
      {cap('Ask the PDF')}
    </button>
  )
}
function Bars() {
  const [seed, setSeed] = useState(1)
  const raw = [0, 1, 2, 3].map((i) => Math.exp(2 * Math.sin(seed * 1.7 + i * 2.3))), tot = raw.reduce((a, b) => a + b), p = raw.map((r) => r / tot), top = p.indexOf(Math.max(...p))
  return (
    <button className={box + ' relative'} onClick={() => setSeed((s) => s + 1)} onPointerEnter={() => setSeed((s) => s + 1)} aria-label="Classifier demo: tap to classify another complaint">
      <span className="grid gap-1.5">{p.map((v, i) => <span key={i} className="flex items-center gap-2"><span className="w-16 shrink-0">Category {'ABCD'[i]}</span>
        <span className="h-2 rounded transition-all duration-500" style={{ width: `${v * 100}%`, background: i === top ? 'rgb(var(--acc))' : 'rgb(var(--ink)/.25)' }} /></span>)}</span>
      {cap('Classify a complaint')}
    </button>
  )
}
const previews = { documents: Doc, classifier: Bars, gradient: Grad }

export default function ProjectPreview({ kind }: { kind: ProjectPreviewKind }) {
  const Preview = previews[kind]
  return <Preview />
}
