import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt))

function createParticleField() {
  const count = 120
  const positions = new Float32Array(count * 3)
  let seed = 19
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < count; i += 1) {
    const radius = 2.15 + random() * 2.5
    const theta = random() * Math.PI * 2
    const phi = Math.acos(2 * random() - 1)
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.82
    positions[i * 3 + 2] = radius * Math.cos(phi) * 0.62 - 0.45
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const material = new THREE.PointsMaterial({
    color: 0x77857a,
    size: 0.032,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  })
  return new THREE.Points(geometry, material)
}

/**
 * Three.js centerpiece for the home hero: a kinetic gyroscope sculpture with a
 * faceted dark green gem, three tumbling rings, an orbit with travelling beads,
 * low-poly satellites and a particle field for depth. The camera orbits gently
 * with the pointer and each object floats on its own rhythm.
 */
export default function HeroScene() {
  const hostRef = useRef(null)
  const stageRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    const stage = stageRef.current
    const hero = host?.closest('.hero') || stage
    if (!host || !stage) return undefined

    let renderer
    try {
      const probe = document.createElement('canvas')
      const gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl')
      if (!gl) throw new Error('WebGL unavailable')
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      setFailed(true)
      return undefined
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.07
    renderer.domElement.className = 'hero-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60)
    camera.position.set(0, 0.14, 7.45)

    // Warm key, coral bounce and cool rim keep the sculpture crisp from every side.
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x88937f, 1.55))
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 3.25)
    keyLight.position.set(4.5, 5.5, 7)
    scene.add(keyLight)
    const bounceLight = new THREE.DirectionalLight(0xe98b63, 1.35)
    bounceLight.position.set(-5, -2, 4)
    scene.add(bounceLight)
    const rimLight = new THREE.DirectionalLight(0xf7f1e6, 1.85)
    rimLight.position.set(-1, 3.5, -6)
    scene.add(rimLight)

    const coralMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd8754f,
      roughness: 0.25,
      metalness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    })
    const forestMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x20352e,
      roughness: 0.2,
      metalness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.16,
      flatShading: true,
    })
    const sageMaterial = new THREE.MeshStandardMaterial({ color: 0x9da98a, roughness: 0.46, metalness: 0.34 })
    const pearlMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf1e8dc,
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.14,
    })
    const orbitLineMaterial = new THREE.MeshBasicMaterial({ color: 0xc8a28e, transparent: true, opacity: 0.6 })
    const beadGeometry = new THREE.SphereGeometry(0.06, 20, 20)

    const world = new THREE.Group()
    scene.add(world)

    const particles = createParticleField()
    world.add(particles)

    // The gyroscope.
    const sculpture = new THREE.Group()
    sculpture.position.set(0.12, 0.02, 0.08)
    world.add(sculpture)

    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), forestMaterial)
    gem.position.set(0, 0, 0.06)
    gem.rotation.set(0.22, 0.35, 0.08)
    sculpture.add(gem)

    const ringCoral = new THREE.Group()
    ringCoral.rotation.set(1.08, 0.24, 0.28)
    ringCoral.add(new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.115, 48, 200), coralMaterial))
    sculpture.add(ringCoral)
    const ringCoralBase = ringCoral.rotation.clone()

    const ringSage = new THREE.Group()
    ringSage.rotation.set(0.34, 1.02, -0.28)
    ringSage.add(new THREE.Mesh(new THREE.TorusGeometry(1.93, 0.045, 32, 220), sageMaterial))
    sculpture.add(ringSage)
    const ringSageBase = ringSage.rotation.clone()

    const ringPearl = new THREE.Group()
    ringPearl.rotation.set(1.32, -0.52, 0.72)
    ringPearl.add(new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.075, 40, 190), pearlMaterial))
    sculpture.add(ringPearl)
    const ringPearlBase = ringPearl.rotation.clone()

    // Fine orbit line with beads circling the whole sculpture.
    const orbitBase = new THREE.Group()
    orbitBase.position.copy(sculpture.position)
    orbitBase.rotation.set(1.08, 0.12, -0.34)
    world.add(orbitBase)
    const orbitSpinner = new THREE.Group()
    orbitBase.add(orbitSpinner)
    orbitSpinner.add(new THREE.Mesh(new THREE.TorusGeometry(2.34, 0.007, 8, 210), orbitLineMaterial))
    ;[0.2, 2.3, 4.4].forEach((angle, index) => {
      const bead = new THREE.Mesh(beadGeometry, index === 1 ? pearlMaterial : coralMaterial)
      bead.position.set(Math.cos(angle) * 2.34, Math.sin(angle) * 2.34, 0)
      orbitSpinner.add(bead)
    })

    // Low-poly satellites floating at different depths.
    const satelliteSpecs = [
      { geometry: new THREE.OctahedronGeometry(0.3, 0), material: coralMaterial, position: [-2.05, 1.35, 0.24], amp: 0.16, speed: 0.62, phase: 0.5, spin: 0.12 },
      { geometry: new THREE.DodecahedronGeometry(0.25, 0), material: pearlMaterial, position: [2.02, 1.18, 0.5], amp: 0.2, speed: 0.54, phase: 1.6, spin: -0.14 },
      { geometry: new THREE.IcosahedronGeometry(0.21, 0), material: forestMaterial, position: [-1.86, -1.4, 0.62], amp: 0.15, speed: 0.7, phase: 2.7, spin: 0.16 },
      { geometry: new THREE.SphereGeometry(0.25, 48, 48), material: sageMaterial, position: [1.95, -1.32, 0.26], amp: 0.17, speed: 0.58, phase: 3.9, spin: 0.07 },
      { geometry: new THREE.SphereGeometry(0.135, 32, 32), material: coralMaterial, position: [0.52, 1.86, 0.02], amp: 0.13, speed: 0.76, phase: 5.0, spin: -0.1 },
    ]

    const satellites = satelliteSpecs.map((spec) => {
      const mesh = new THREE.Mesh(spec.geometry, spec.material)
      mesh.position.set(...spec.position)
      world.add(mesh)
      return { mesh, base: mesh.position.clone(), rot: mesh.rotation.clone(), amp: spec.amp, speed: spec.speed, phase: spec.phase, spin: spec.spin }
    })

    const pointer = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    let scroll = 0
    let scrollTarget = 0
    let rafId = 0
    let running = true
    let lastTime = 0
    let elapsed = 0

    const updateSize = () => {
      const width = Math.max(host.clientWidth, 1)
      const height = Math.max(host.clientHeight, 1)
      const aspect = width / height
      renderer.setSize(width, height, false)
      camera.aspect = aspect
      camera.position.z = aspect < 0.9 ? 8.65 : aspect < 1.12 ? 7.95 : 7.45
      camera.updateProjectionMatrix()
      if (reducedMotion) drawFrame(0)
    }

    const drawFrame = (dt) => {
      pointer.x = damp(pointer.x, target.x, 4.2, dt || 1)
      pointer.y = damp(pointer.y, target.y, 4.2, dt || 1)
      scroll = damp(scroll, scrollTarget, 4, dt || 1)

      camera.position.x = pointer.x * 0.66
      camera.position.y = 0.14 + pointer.y * 0.4
      camera.lookAt(0, 0, 0)

      world.rotation.y = pointer.x * 0.22
      world.rotation.x = -pointer.y * 0.14
      world.rotation.z = scroll * 0.06
      world.position.y = scroll * 0.45

      sculpture.rotation.y = -0.16 + pointer.x * 0.2 + Math.sin(elapsed * 0.3) * 0.06
      sculpture.rotation.x = 0.08 - pointer.y * 0.12 + Math.cos(elapsed * 0.24) * 0.03
      sculpture.rotation.z = -0.04 + Math.sin(elapsed * 0.2) * 0.03

      gem.rotation.y = elapsed * 0.3 + pointer.x * 0.2
      gem.rotation.x = 0.2 + Math.sin(elapsed * 0.24) * 0.22
      gem.rotation.z = 0.1 + Math.sin(elapsed * 0.18) * 0.08
      gem.scale.setScalar(1 + Math.sin(elapsed * 1.1) * 0.025)

      ringCoral.rotation.x = ringCoralBase.x + elapsed * 0.2
      ringCoral.rotation.y = ringCoralBase.y + Math.sin(elapsed * 0.34) * 0.2
      ringCoral.rotation.z = ringCoralBase.z + Math.sin(elapsed * 0.22) * 0.08

      ringSage.rotation.y = ringSageBase.y - elapsed * 0.17
      ringSage.rotation.x = ringSageBase.x + Math.cos(elapsed * 0.3) * 0.24
      ringSage.rotation.z = ringSageBase.z + Math.sin(elapsed * 0.26) * 0.06

      ringPearl.rotation.x = ringPearlBase.x - elapsed * 0.24
      ringPearl.rotation.z = ringPearlBase.z + Math.sin(elapsed * 0.4) * 0.28
      ringPearl.rotation.y = ringPearlBase.y + Math.cos(elapsed * 0.27) * 0.14

      orbitSpinner.rotation.z = elapsed * 0.14
      orbitBase.rotation.y = 0.12 + Math.sin(elapsed * 0.22) * 0.08

      satellites.forEach((item) => {
        const wave = elapsed * item.speed + item.phase
        item.mesh.position.y = item.base.y + Math.sin(wave) * item.amp
        item.mesh.position.x = item.base.x + Math.cos(wave * 0.62) * item.amp * 0.38
        item.mesh.position.z = item.base.z + Math.sin(wave * 0.5) * 0.1
        item.mesh.rotation.x = item.rot.x + elapsed * item.spin * 1.2
        item.mesh.rotation.y = item.rot.y + elapsed * item.spin
        item.mesh.rotation.z = item.rot.z + Math.sin(wave * 0.7) * 0.16
      })

      particles.rotation.y = elapsed * 0.02
      particles.rotation.x = pointer.y * 0.05

      renderer.render(scene, camera)
    }

    const tick = (time) => {
      if (!running) return
      rafId = requestAnimationFrame(tick)
      const seconds = time / 1000
      const dt = lastTime ? Math.min(seconds - lastTime, 0.05) : 0.016
      lastTime = seconds
      elapsed += dt
      scrollTarget = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4)
      drawFrame(dt)
    }

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      const rect = hero.getBoundingClientRect()
      target.x = Math.min(Math.max(((event.clientX - rect.left) / rect.width) * 2 - 1, -1), 1)
      target.y = Math.min(Math.max(((event.clientY - rect.top) / rect.height) * 2 - 1, -1), 1)
    }
    const onPointerLeave = () => {
      target.x = 0
      target.y = 0
    }

    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(host)
    updateSize()

    if (reducedMotion) {
      scrollTarget = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4)
      elapsed = 0.55
      drawFrame(1)
    } else {
      hero.addEventListener('pointermove', onPointerMove, { passive: true })
      hero.addEventListener('pointerleave', onPointerLeave, { passive: true })
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      running = false
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      hero.removeEventListener('pointermove', onPointerMove)
      hero.removeEventListener('pointerleave', onPointerLeave)

      const geometries = new Set()
      const materials = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        if (object.material) {
          const list = Array.isArray(object.material) ? object.material : [object.material]
          list.forEach((material) => materials.add(material))
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div ref={stageRef} className={`hero-scene${failed ? ' is-fallback' : ''}`}>
      <div ref={hostRef} className="hero-canvas-host" />
      {failed && (
        <div className="hero-fallback" aria-hidden="true">
          <span className="fallback-gem" />
          <span className="fallback-ring ring-a" />
          <span className="fallback-ring ring-b" />
          <span className="fallback-ring ring-c" />
          <span className="fallback-orb orb-a" />
          <span className="fallback-orb orb-b" />
          <span className="fallback-orb orb-c" />
        </div>
      )}
    </div>
  )
}
