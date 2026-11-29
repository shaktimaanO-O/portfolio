import type { ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { profile } from '../data/portfolio'

export default function Hero() {
  return (
    <header id="base" className="scenic-view relative isolate flex min-h-[100svh] items-end overflow-hidden">
      <div className="scenic-copy relative mx-auto w-full max-w-6xl px-6 pb-[clamp(3rem,12svh,7rem)] pt-28 lg:px-10">
        <p className="scenic-label">Base Camp <span>·</span> 3,200 m</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.75rem,7.2vw,6rem)] leading-[1.01]">{profile.name}</h1>
        <p className="mt-4 max-w-xl text-[clamp(1rem,1.8vw,1.22rem)] leading-relaxed text-white/90">{profile.headline}</p>
        <p className="mt-1 font-display text-lg italic text-white/90">“{profile.tagline}”</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#trail" className="btn scenic-primary">Explore the Trail <ArrowDown size={16} aria-hidden="true" /></a>
          <ResumeLink className="btn scenic-secondary">View Résumé</ResumeLink>
        </div>
      </div>
    </header>
  )
}

export function ResumeLink({ className, children, download }: { className?: string; children: ReactNode; download?: boolean }) {
  return (
    <a className={className} href={profile.resume} download={download} target={download ? undefined : '_blank'} rel="noopener noreferrer">
      {children}
    </a>
  )
}
