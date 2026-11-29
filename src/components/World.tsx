import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import heightUrl from '../assets/terrain/height.png?url'
import paletteUrl from '../assets/terrain/trek-palette.webp?url'
import normalUrl from '../assets/terrain/trek-normal.webp?url'
import detailUrl from '../assets/terrain/trek-detail.webp?url'
import { CAMPS } from '../hooks/useCamps'
import { heightFromRGB, makeTerrain, META, type Terrain } from './terrainCore'
import { tileGeometry, TILE, TILES } from './terrainTiles'
import { trekPose } from './trekCamera'
import { progFromScroll, tForAlt } from './trekMath'
import { animateTrekker, buildTrekker } from './trekker'
import { buildHigherRange, buildPines } from './trekScenery'

const LOOK = {
  day: { fog: '#bdd9e8', density: .00039, exposure: 1.09, sun: 2.25, sunColor: '#fff2db', skyLight: '#d2e8ff', groundLight: '#b8b8a6', fill: 1.44 },
  night: { fog: '#263a54', density: .00040, exposure: 1.14, sun: 1.13, sunColor: '#b4cdfb', skyLight: '#8199c7', groundLight: '#46516a', fill: .85 },
}
const CAMP_ALTITUDES = CAMPS.map((camp) => camp[2])
const DETAIL_DISTANCES = [170, 400, 800]

type Assets = { terrain: Terrain; palette: THREE.Texture; normals: THREE.Texture; detail: THREE.Texture }
type WorldProps = { night: boolean; camps: number[]; low: boolean; onError: () => void }

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

async function loadAssets(anisotropy: number): Promise<Assets> {
  const [height, paletteImage, normalImage, detailImage] = await Promise.all([
    loadImage(heightUrl), loadImage(paletteUrl), loadImage(normalUrl), loadImage(detailUrl),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = height.width
  canvas.height = height.height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw Error('Terrain heightmap could not be decoded')
  context.drawImage(height, 0, 0)
  const terrain = makeTerrain(heightFromRGB(context.getImageData(0, 0, canvas.width, canvas.height).data, 4))
  const palette = new THREE.Texture(paletteImage)
  palette.colorSpace = THREE.SRGBColorSpace
  palette.anisotropy = Math.min(4, anisotropy)
  palette.needsUpdate = true
  const normals = new THREE.Texture(normalImage)
  normals.anisotropy = palette.anisotropy
  normals.needsUpdate = true
  const detail = new THREE.Texture(detailImage)
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping
  detail.anisotropy = palette.anisotropy
  detail.needsUpdate = true
  return { terrain, palette, normals, detail }
}

function disposeTextures({ palette, normals, detail }: Assets) {
  palette.dispose()
  normals.dispose()
  detail.dispose()
}

function buildWorld({ terrain, palette, normals, detail }: Assets, low: boolean) {
  const root = new THREE.Group()
  const ground = new THREE.MeshStandardMaterial({
    map: palette, normalMap: normals, normalMapType: THREE.ObjectSpaceNormalMap, roughness: .95,
  })
  ground.onBeforeCompile = (shader) => {
    shader.uniforms.trekDetailMap = { value: detail }
    shader.fragmentShader = 'uniform sampler2D trekDetailMap;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       float grain = texture2D(trekDetailMap, vMapUv * 244.0).r;
       float snowCover = smoothstep(0.36, 0.76, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)));
       diffuseColor.rgb *= 1.0 + (grain - 0.5) * mix(1.05, 0.28, snowCover);`,
    )
  }
  const placeholder = new THREE.BufferGeometry()
  const steps = low ? [2, 4, 8, 16] : [1, 2, 4, 8]
  const tiles = Array.from({ length: TILES ** 2 }, (_, index) => {
    const i = index % TILES, j = Math.floor(index / TILES)
    const mesh = new THREE.Mesh(placeholder, ground)
    root.add(mesh)
    return {
      i, j, mesh, level: -1, geometries: [] as THREE.BufferGeometry[],
      x: META.x0 + (i + .5) * TILE * terrain.cell,
      z: META.z0 - (j + .5) * TILE * terrain.cell,
    }
  })

  const trekker = buildTrekker()
  root.add(buildHigherRange(), buildPines(terrain, low), trekker.root)

  const poleMaterial = new THREE.MeshLambertMaterial({ color: '#d9dde3' })
  const tentGeometry = new THREE.ConeGeometry(1.8, 1.7, 4)
  const tentMaterials = ['#387995', '#dd823a'].map((color) => new THREE.MeshLambertMaterial({ color }))
  CAMP_ALTITUDES.slice(0, -1).forEach((altitude, index) => {
    const { x, z, yaw } = trekPose(tForAlt(altitude), terrain).trekker
    const tent = new THREE.Mesh(tentGeometry, tentMaterials[index % tentMaterials.length])
    const campX = x + Math.cos(yaw) * 4.2, campZ = z - Math.sin(yaw) * 4.2
    tent.position.set(campX, terrain.height(campX, campZ) + .8, campZ)
    tent.rotation.y = Math.PI / 4 + yaw
    root.add(tent)
  })

  const flag = new THREE.Group()
  flag.position.set(...trekPose(1, terrain).flag)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 8, 8), poleMaterial)
  pole.position.y = 4
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.05, 10, 4),
    new THREE.MeshLambertMaterial({ color: '#cf442f', side: THREE.DoubleSide }),
  )
  cloth.position.set(1.75, 6.9, 0)
  flag.add(pole, cloth)
  root.add(flag)

  const sun = new THREE.DirectionalLight()
  sun.position.set(-.66, .67, .45)
  const hemisphere = new THREE.HemisphereLight()
  root.add(sun, hemisphere)
  return { root, placeholder, tiles, steps, trekker, sun, hemisphere, cloth }
}

function Landscape({ assets, night, camps, low }: Pick<WorldProps, 'night' | 'camps' | 'low'> & { assets: Assets }) {
  const { camera, gl, scene, invalidate, size } = useThree()
  const world = useMemo(() => buildWorld(assets, low), [assets, low])
  const control = useRef({ scroll: 0, progress: 0, speed: 0, first: true })
  const aim = useRef(new THREE.Vector3())
  const targetCamera = useRef(new THREE.Vector3())
  const targetAim = useRef(new THREE.Vector3())

  useEffect(() => {
    const refresh = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      control.current.scroll = THREE.MathUtils.clamp(scrollY / maxScroll, 0, 1)
      invalidate()
    }
    refresh()
    window.addEventListener('scroll', refresh, { passive: true })
    window.addEventListener('resize', refresh)
    return () => {
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('resize', refresh)
    }
  }, [camps, invalidate])

  useEffect(() => {
    const redraw = (event: PointerEvent) => { if (event.pointerType === 'mouse') invalidate() }
    window.addEventListener('pointermove', redraw, { passive: true })
    return () => window.removeEventListener('pointermove', redraw)
  }, [invalidate])

  useEffect(() => {
    const light = night ? LOOK.night : LOOK.day
    scene.fog = new THREE.FogExp2(light.fog, light.density)
    gl.toneMappingExposure = light.exposure
    world.sun.color.set(light.sunColor)
    world.sun.intensity = light.sun
    world.hemisphere.color.set(light.skyLight)
    world.hemisphere.groundColor.set(light.groundLight)
    world.hemisphere.intensity = light.fill
    world.trekker.lamp.visible = night
    world.trekker.lamp.intensity = night ? 24 : 0
    invalidate()
  }, [night, world, scene, gl, invalidate])

  useEffect(() => () => {
    const geometries = new Set([world.placeholder, ...world.tiles.flatMap((tile) => tile.geometries)])
    const materials = new Set<THREE.Material>()
    world.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      geometries.add(object.geometry)
      if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material))
      else materials.add(object.material)
      if (object instanceof THREE.InstancedMesh) object.dispose()
    })
    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())
  }, [world])

  useFrame(({ clock, pointer }, elapsed) => {
    const frame = control.current, dt = THREE.MathUtils.clamp(elapsed, 1 / 120, .1)
    const destination = progFromScroll(frame.scroll, camps, CAMP_ALTITUDES)
    const previous = frame.progress
    const reached = Math.abs(destination - previous) < .000015
    frame.progress = frame.first || reached ? destination : THREE.MathUtils.damp(previous, destination, 5, dt)
    const speed = frame.first ? 0 : Math.abs(frame.progress - previous) * META.length / dt
    frame.speed = THREE.MathUtils.damp(frame.speed, speed, 9, dt)
    const pose = trekPose(frame.progress, assets.terrain, pointer.x * .65, pointer.y * .65)
    const { trekker } = world
    trekker.root.position.set(pose.trekker.x, pose.trekker.y, pose.trekker.z)
    trekker.root.rotation.y = pose.trekker.yaw
    trekker.lean.rotation.x = pose.trekker.pitch
    animateTrekker(trekker, dt, clock.elapsedTime, frame.speed)

    targetCamera.current.set(...pose.cam)
    targetAim.current.set(...pose.look)
    if (size.width < size.height) {
      targetAim.current.y -= 7 * (1 - THREE.MathUtils.smoothstep(frame.progress, .1, .65))
    }
    const ease = frame.first ? 1 : 1 - Math.exp(-dt * 9)
    frame.first = false
    camera.position.lerp(targetCamera.current, ease)
    camera.position.y = Math.max(camera.position.y, assets.terrain.height(camera.position.x, camera.position.z) + 4)
    aim.current.lerp(targetAim.current, ease)
    camera.lookAt(aim.current)

    for (const tile of world.tiles) {
      const distance = Math.hypot(tile.x - camera.position.x, tile.z - camera.position.z)
      const next = DETAIL_DISTANCES.findIndex((limit) => distance < limit)
      const level = next === -1 ? world.steps.length - 1 : next
      if (level !== tile.level) {
        tile.level = level
        tile.mesh.geometry = tile.geometries[level] ??= tileGeometry(assets.terrain, tile.i, tile.j, world.steps[level])
      }
    }

    const cloth = world.cloth.geometry.attributes.position
    for (let i = 0; i < cloth.count; i++) {
      const x = cloth.getX(i) + 1.7
      cloth.setZ(i, Math.sin(x * 2.4 - clock.elapsedTime * 4) * .12 * x)
    }
    cloth.needsUpdate = true
    if (!reached || frame.speed > .12 || camera.position.distanceToSquared(targetCamera.current) > .0025 || aim.current.distanceToSquared(targetAim.current) > .03) {
      invalidate()
    }
  })

  return <primitive object={world.root} />
}

function Scene({ night, camps, low, onError }: WorldProps) {
  const gl = useThree((state) => state.gl)
  const [assets, setAssets] = useState<Assets | null>(null)
  useEffect(() => {
    let stopped = false
    let loaded: Assets | undefined
    loadAssets(gl.capabilities.getMaxAnisotropy()).then((result) => {
      if (stopped) disposeTextures(result)
      else {
        loaded = result
        setAssets(result)
      }
    }).catch(() => { if (!stopped) onError() })
    return () => {
      stopped = true
      if (loaded) disposeTextures(loaded)
    }
  }, [gl, onError])
  return assets && <Landscape assets={assets} night={night} camps={camps} low={low} />
}

export default function World(props: WorldProps) {
  return (
    <Canvas
      frameloop="demand"
      eventSource={document.documentElement}
      eventPrefix="client"
      dpr={props.low ? 1 : [1, 1.4]}
      camera={{ fov: 53, near: .55, far: 7200 }}
      gl={{ antialias: !props.low, powerPreference: 'default' }}
      style={{ pointerEvents: 'none' }}
    >
      <Scene {...props} />
    </Canvas>
  )
}
