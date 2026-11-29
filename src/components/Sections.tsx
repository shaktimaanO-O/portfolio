import { lazy, Suspense, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Braces, Brain, ChartNoAxesCombined, Database, Github, Linkedin, Mail, Server, Wrench, FileText } from 'lucide-react'
import { achievements, competitiveProgramming, education, goals, profile, projects, skills } from '../data/portfolio'
import { ResumeLink } from './Hero'

function Section({ id, label, alt, title, children }: { id: string; label: string; alt: string; title: string; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} className="relative py-4 md:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <div className="checkpoint-panel max-w-4xl rounded-2xl border border-ink/10 bg-bg/95 p-6 sm:p-9 lg:max-w-3xl lg:p-10">
          <p className="label">{label} <span className="text-mute">· {alt}</span></p>
          <h2 className="mb-8 mt-3 font-display text-[clamp(2.05rem,4.6vw,3.5rem)] leading-tight">{title}</h2>
          {children}
        </div>
      </div>
    </section>
  )
}
const ProjectPreview = lazy(() => import('./ProjectPreview'))
const icons = { code: Braces, server: Server, db: Database, brain: Brain, chart: ChartNoAxesCombined, tools: Wrench }

export function Trailhead() {
  return (
    <Section id="trail" label="The Trail" alt="3,450 m" title="About & Education">
      <p className="mb-8 max-w-2xl leading-relaxed text-mute">{profile.about}</p>
      <div className="card">
        <p className="label">Education · {education.years}</p>
        <h3 className="mt-2 font-display text-xl">{education.college}</h3>
        <p className="mt-1 text-mute">{education.degree} · {education.university}</p>
        <p className="mt-2 text-sm text-mute">CGPA {education.cgpa}</p>
      </div>
    </Section>
  )
}
export function Gear() {
  return (
    <Section id="gear" label="Expedition Gear" alt="3,650 m" title="Technical Skills">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{skills.map((s) => { const I = icons[s.icon]; return (
        <div key={s.name} className="card"><h3 className="mb-3 flex items-center gap-3 font-display text-lg"><I size={20} className="text-acc" />{s.name}</h3>
          <div className="flex flex-wrap gap-2">{s.items.map((i) => <span key={i} className="chip">{i}</span>)}</div></div>) })}</div>
    </Section>
  )
}
export function Camps() {
  return (
    <Section id="camps" label="Campsites" alt="3,850 m" title="Featured Projects">
      <div className="grid gap-5 md:grid-cols-2">{projects.map((p, i) => (
        <motion.article key={p.name} whileHover={{ scale: 1.015 }} className={p.preview === 'gradient' ? 'card md:col-span-2' : 'card'}>
          <Suspense fallback={<div className="mb-4 h-28 rounded-xl bg-bg2" />}><ProjectPreview kind={p.preview} /></Suspense>
          <p className="text-xs font-semibold uppercase tracking-widest text-acc">Camp {i + 1} · {p.altitude.toLocaleString('en-IN')} m</p>
          <h3 className="font-display text-xl">{p.name}</h3><p className="mt-1 text-mute">{p.desc}</p>
          <div className="mt-3 flex flex-wrap gap-2">{p.stack.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          <div className="mt-4 flex gap-4 text-sm font-semibold text-acc">
            <a href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on GitHub`} className="inline-flex items-center gap-1.5 hover:underline"><Github size={15} aria-hidden="true" />GitHub</a>
          </div></motion.article>))}</div>
    </Section>
  )
}
export function Milestones() {
  return (
    <Section id="miles" label="Milestones" alt="4,050 m" title="Competitive Programming">
      <p className="mb-6 max-w-xl text-mute">I like problems that look easy until you read the constraints.</p>
      <ul aria-label="Coding profiles" className="grid gap-3 sm:grid-cols-2">
        {competitiveProgramming.map(({ platform, standing, url }) => (
          <li key={platform}>
            <a href={url} target="_blank" rel="noopener noreferrer" className="card flex h-full items-start justify-between gap-3 !p-4">
              <span><span className="block font-semibold">{platform}</span><span className="mt-1 block text-sm text-mute">{standing}</span></span>
              <ArrowUpRight size={16} className="mt-0.5 shrink-0 text-acc" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <h3 className="mb-3 mt-8 font-display text-xl">Other milestones</h3>
      <ul className="list-disc space-y-2 pl-5 text-mute marker:text-acc">
        {achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
      </ul>
    </Section>
  )
}
export function Horizon() {
  return (
    <Section id="horizon" label="Future Goals" alt="4,150 m" title="Next on the Build List">
      <div className="grid gap-4 md:grid-cols-3">{goals.map((g) => <div key={g.t} className="card !p-4"><h3 className="font-display text-lg leading-snug">{g.t}</h3><p className="mt-2 text-sm leading-relaxed text-mute">{g.d}</p></div>)}</div>
    </Section>
  )
}
export function Contact() {
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Hello from ' + f.get('n'))}&body=${encodeURIComponent(String(f.get('m')))}`
  }
  return (
    <Section id="contact" label="The Journey Continues" alt="4,200 m" title="Let’s Build Something">
      <div className="flex flex-wrap gap-3">
        <a className="btn" href={profile.github} target="_blank" rel="noopener noreferrer"><Github size={16} />GitHub</a>
        <a className="btn" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16} />LinkedIn</a>
        <a className="btn btn-p" href={`mailto:${profile.email}`}><Mail size={16} />Email</a>
        <ResumeLink className="btn" download><FileText size={16} />Download résumé</ResumeLink>
      </div>
      <form onSubmit={send} className="mt-8 grid max-w-lg gap-3">
        <input name="n" required placeholder="Your name" aria-label="Your name" className="rounded-xl border border-ink/15 bg-bg/70 px-4 py-3" />
        <textarea name="m" required rows={4} placeholder="Say hello…" aria-label="Message" className="rounded-xl border border-ink/15 bg-bg/70 px-4 py-3" />
        <button className="btn btn-p justify-center" type="submit">Send via email</button>
      </form>
      <a href="#summit-view" className="mt-8 inline-flex font-semibold text-acc hover:underline">See the summit view <span aria-hidden="true" className="ml-2">↓</span></a>
    </Section>
  )
}

export function Snowline() {
  return (
    <section id="snowline" aria-label="A rocky mountain pass at the snowline" tabIndex={-1} className="scenic-view relative isolate flex min-h-[clamp(13rem,42svh,25rem)] items-end overflow-hidden">
      <div className="scenic-copy relative mx-auto w-full max-w-6xl px-6 pb-6 lg:px-10 lg:pb-8">
        <p className="scenic-label">4,000 m</p>
        <h2 className="mt-3 font-display text-[clamp(2.25rem,6vw,4rem)] leading-none">The Snowline</h2>
      </div>
    </section>
  )
}

export function SummitView() {
  return (
    <section id="summit-view" tabIndex={-1} aria-label="Summit view toward a higher snow-covered peak" className="scenic-view relative isolate flex min-h-[calc(100svh-72px)] items-end overflow-hidden">
      <div className="scenic-copy relative mx-auto w-full max-w-6xl px-6 pb-12 lg:px-10 lg:pb-20">
        <p className="scenic-label">Summit <span>·</span> 4,200 m</p>
      <h2 className="mt-3 max-w-2xl font-display text-[clamp(2.3rem,5.5vw,4.6rem)] leading-[1.06]">Every summit reveals another horizon.</h2>
      </div>
    </section>
  )
}
