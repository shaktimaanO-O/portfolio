import { Component, lazy, Suspense, type ReactNode } from 'react'
import Fallback from './Fallback'
const World = lazy(() => import('./World'))
class Boundary extends Component<{ children: ReactNode; fallback: ReactNode; onError: () => void }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.err ? this.props.fallback : this.props.children }
}
const hasWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
export const canUse3D = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && hasWebGL()
const isLow = () => (navigator.hardwareConcurrency || 4) < 4 || innerWidth < 768
const Static = () => <div className="absolute inset-0"><Fallback /></div>

export default function SkyBackdrop({ night, camps, use3D, onError }: { night: boolean; camps: number[]; use3D: boolean; onError: () => void }) {
  return (
    <div aria-hidden="true" className="trek-sky pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {use3D ? (
        <Boundary fallback={<Static />} onError={onError}>
          <Suspense fallback={<Static />}><World night={night} camps={camps} low={isLow()} onError={onError} /></Suspense>
        </Boundary>
      ) : <Static />}
    </div>
  )
}
