import { useLayoutEffect, useRef, useState } from 'react'
import type { Mode } from '../hooks/useTheme'
import cloud from '../assets/photos/expedition/cloud.webp'
import day from '../assets/photos/expedition/panorama-day.webp'
import night from '../assets/photos/expedition/panorama-night.webp'
import terrain from '../assets/photos/expedition/panorama-foreground.webp'

const artwork = { day, night }
const modes: Mode[] = ['day', 'night']
const ASPECT = 3
const SNOWLINE = .58
const RIDGE = .86
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const mix = (from: number, to: number, t: number) => from + (to - from) * t
const ease = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}

function curve(from: number, to: number, startSlope: number, endSlope: number, t: number) {
  return mix(from, to, t * t * (3 - 2 * t))
    + t * (1 - t) * ((1 - t) * startSlope - t * endSlope)
}

function scrollProgress(y: number, passY: number, summitY: number) {
  const upperDistance = summitY - passY
  const lowerRate = SNOWLINE / passY
  const upperRate = (1 - SNOWLINE) / upperDistance
  // Use the same camera speed either side of the pass, even on layouts with unequal sections.
  const passRate = 2 / (1 / lowerRate + 1 / upperRate)
  return y <= passY
    ? curve(0, SNOWLINE, SNOWLINE, passRate * passY, clamp(y / passY))
    : curve(SNOWLINE, 1, passRate * upperDistance, 1 - SNOWLINE, clamp((y - passY) / upperDistance))
}

// Normalized image coordinates along the dirt path and onto the snowy ridge.
const trail = [
  [.156, .905],
  [.216, .801],
  [.31, .728],
  [.453, .671],
  [.564, .626],
  [.668, .515],
  [.725, .403],
  [.765, .354],
] as const

function trailPoint(progress: number) {
  const step = progress * (trail.length - 1)
  const index = Math.min(Math.floor(step), trail.length - 2)
  const t = step - index
  const before = trail[Math.max(0, index - 1)]
  const start = trail[index]
  const end = trail[index + 1]
  const after = trail[Math.min(trail.length - 1, index + 2)]
  const interpolate = (axis: 0 | 1) => {
    const startSlope = (end[axis] - before[axis]) / 2
    const endSlope = index === trail.length - 2 ? 0 : (after[axis] - start[axis]) / 2
    return curve(start[axis], end[axis], startSlope, endSlope, t)
  }
  return { x: interpolate(0), y: interpolate(1) }
}

function frameOffset(offset: number, imageSize: number, viewportSize: number) {
  return Math.min(0, Math.max(viewportSize - imageSize, offset))
}

// The field wraps off-screen. Depth sets both drift speed and apparent size.
const flakes = Array.from({ length: 72 }, () => ({
  x: Math.random(),
  y: Math.random(),
  depth: Math.random(),
  phase: Math.random() * Math.PI * 2,
}))

function drawSnow(ctx: CanvasRenderingContext2D, width: number, height: number, seconds: number) {
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#edf6ff'
  const count = Math.min(flakes.length, Math.round(24 + width / 33))

  for (let i = 0; i < count; i++) {
    const { x, y, depth, phase } = flakes[i]
    const drift = seconds * (26 + depth * 80) + Math.sin(seconds * .75 + phase) * 16
    const across = (x * width + drift + 36) % (width + 72) - 36
    const down = (y * height + seconds * (13 + depth * 36)) % (height + 16) - 8
    ctx.globalAlpha = .23 + depth * .5
    ctx.beginPath()
    ctx.ellipse(across, down, .6 + depth * 1.65, .4 + depth * .64, .34, 0, Math.PI * 2)
    ctx.fill()
  }
}

export default function PhotoBackdrop({ mode }: { mode: Mode }) {
  const backdrop = useRef<HTMLDivElement>(null)
  const mountains = useRef<HTMLDivElement>(null)
  const foreground = useRef<HTMLImageElement>(null)
  const snow = useRef<HTMLCanvasElement>(null)
  const mistLayer = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState<Partial<Record<Mode, boolean>>>({})
  const other = mode === 'day' ? 'night' : 'day'
  const visible = loaded[mode] || !loaded[other] ? mode : other

  useLayoutEffect(() => {
    const viewport = backdrop.current
    const distance = mountains.current
    const nearby = foreground.current
    const canvas = snow.current
    const haze = mistLayer.current
    const main = document.getElementById('main')
    const pass = document.getElementById('snowline')
    const summit = document.getElementById('summit-view')
    if (!viewport || !distance || !nearby || !canvas || !haze || !pass || !summit) return

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = matchMedia('(any-hover: hover) and (any-pointer: fine)')
    const snowContext = canvas.getContext('2d')
    let frame = 0
    let measure = true
    let cameraDirty = true
    let width = 0, height = 0, artWidth = 0, artHeight = 0
    let passY = 0, summitY = 0
    let wantX = 0, wantY = 0, lookX = 0, lookY = 0
    let snowing = false
    let lastTick = 0, snowTime = 0, lastSnowFrame = -Infinity

    const moveCamera = () => {
      const y = Math.max(0, scrollY)
      if (measure) {
        width = viewport.clientWidth
        height = viewport.clientHeight
        artHeight = Math.max(height * 1.075, width / 2.15)
        artWidth = artHeight * ASPECT
        viewport.style.setProperty('--art-width', `${artWidth}px`)
        viewport.style.setProperty('--art-height', `${artHeight}px`)
        const density = Math.min(devicePixelRatio || 1, 640 / Math.max(width, height, 1))
        const snowWidth = Math.max(1, Math.round(width * density))
        const snowHeight = Math.max(1, Math.round(height * density))
        if (canvas.width !== snowWidth || canvas.height !== snowHeight) {
          canvas.width = snowWidth
          canvas.height = snowHeight
          lastSnowFrame = -Infinity
        }
        snowContext?.setTransform(snowWidth / Math.max(width, 1), 0, 0, snowHeight / Math.max(height, 1), 0, 0)
        const root = document.documentElement
        const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
        const max = root.scrollHeight - innerHeight
        passY = Math.max(1, pass.getBoundingClientRect().top + y - padding)
        summitY = Math.max(passY + 1, Math.min(max, summit.getBoundingClientRect().top + y - padding))
        measure = false
      }

      const position = scrollProgress(y, passY, summitY)
      const travel = motion.matches
        ? position < SNOWLINE * .5 ? 0 : position < (1 + SNOWLINE) * .5 ? SNOWLINE : 1
        : position
      const point = trailPoint(clamp(travel / RIDGE))
      const reveal = ease(RIDGE, 1, travel)
      const climb = ease(.03, RIDGE, travel)
      const zoom = mix(1.05 + .21 * climb, 1.05, reveal)
      const imageWidth = artWidth * zoom
      const imageHeight = artHeight * zoom
      // Keep the path low in the frame while the view climbs. At the ridge the
      // camera leaves the trail to look up and across toward the higher peak.
      const trailX = width * mix(.52, .44, climb) - point.x * imageWidth
      const trailY = height * mix(.915, .49, climb) - point.y * imageHeight
      const x = frameOffset(mix(trailX, width - imageWidth, reveal) - lookX * 9, imageWidth, width)
      const cameraY = frameOffset(mix(trailY, (height - imageHeight) * .07, reveal) - lookY * 6, imageHeight, height)
      distance.style.transform = `translate3d(${x.toFixed(2)}px,${cameraY.toFixed(2)}px,0) scale(${zoom.toFixed(4)})`

      const nearZoom = zoom * 1.07
      const nearX = frameOffset(x - artWidth * (nearZoom - zoom) * mix(point.x, .92, reveal) - lookX * 15,
        artWidth * nearZoom, width)
      const nearY = frameOffset(cameraY - artHeight * (nearZoom - zoom) * point.y - lookY * 7,
        artHeight * nearZoom, height)
      nearby.style.transform = `translate3d(${nearX.toFixed(2)}px,${nearY.toFixed(2)}px,0) scale(${nearZoom.toFixed(4)})`

      const mist = ease(.22, .54, travel) * (1 - ease(.60, .94, travel))
      const flurry = ease(.475, .64, travel) * (1 - ease(.77, .98, travel))
      haze.style.opacity = mist.toFixed(3)
      const shouldSnow = !!snowContext && !motion.matches && flurry > .004
      if (shouldSnow && !snowing) lastSnowFrame = -Infinity
      snowing = shouldSnow
      canvas.style.opacity = snowing ? flurry.toFixed(3) : '0' 
    }

    const update = (now: number) => {
      frame = 0
      const elapsed = lastTick ? Math.min((now - lastTick) / 1000, .048) : 0
      const looking = Math.abs(wantX - lookX) > .002 || Math.abs(wantY - lookY) > .002
      if (cameraDirty || looking) {
        const follow = looking ? 1 - Math.exp(-elapsed * 14) : 1
        lookX += (wantX - lookX) * follow
        lookY += (wantY - lookY) * follow
        moveCamera()
        cameraDirty = false
      }
      if (snowing && snowContext) {
        snowTime += elapsed
        // Soft, drifting flakes can refresh at 30 fps while the camera follows each frame.
        if (now - lastSnowFrame >= 32) {
          drawSnow(snowContext, width, height, snowTime)
          lastSnowFrame = now
        }
      }
      lastTick = now
      if (looking || snowing) queueFrame()
      else lastTick = 0
    }

    const queueFrame = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(update) }
    const schedule = () => { cameraDirty = true; queueFrame() }
    const resetLook = () => { wantX = wantY = 0; schedule() }
    const point = (event: PointerEvent) => {
      if (motion.matches || !pointer.matches || event.pointerType !== 'mouse') return
      wantX = (event.clientX / Math.max(innerWidth, 1)) * 2 - 1
      wantY = (event.clientY / Math.max(innerHeight, 1)) * 2 - 1
      queueFrame()
    }
    const resetMotion = () => {
      wantX = wantY = lookX = lookY = 0
      schedule()
    }
    const visibility = () => {
      cancelAnimationFrame(frame)
      frame = lastTick = 0
      resetMotion()
    }
    const resize = () => { measure = true; schedule() }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    observer?.observe(viewport)
    if (main) observer?.observe(main)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', point, { passive: true })
    document.documentElement.addEventListener('pointerleave', resetLook)
    document.addEventListener('visibilitychange', visibility)
    motion.addEventListener('change', resetMotion)
    pointer.addEventListener('change', resetMotion)
    moveCamera()
    schedule()

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', point)
      document.documentElement.removeEventListener('pointerleave', resetLook)
      document.removeEventListener('visibilitychange', visibility)
      motion.removeEventListener('change', resetMotion)
      pointer.removeEventListener('change', resetMotion)
    }
  }, [])

  return (
    <div ref={backdrop} aria-hidden="true" className="scenic-backdrop pointer-events-none fixed -z-10" data-sky={visible}>
      <div ref={mountains} className="scenic-panorama">
        {modes.filter((theme) => theme === mode || loaded[theme]).map((theme) => (
          <img
            key={theme} src={artwork[theme]} alt="" width={2172} height={724}
            decoding="async" fetchPriority={theme === mode ? 'high' : undefined}
            data-visible={theme === visible}
            className="scenic-picture absolute inset-0 h-full w-full"
            onLoad={() => setLoaded((current) => current[theme] ? current : { ...current, [theme]: true })}
          />
        ))}
      </div>
      <img src={cloud} alt="" className="scenic-cloud" />
      <img src={cloud} alt="" className="scenic-cloud scenic-cloud-far" />
      <div ref={mistLayer} className="scenic-valley-mist" />
      <img ref={foreground} src={terrain} alt="" decoding="async" className="scenic-panorama scenic-foreground" />
      <canvas ref={snow} className="scenic-snow" />
      <div className="scenic-shade absolute inset-0" />
    </div>
  )
}
