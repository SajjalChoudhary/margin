import { useEffect, useRef, useState } from 'react'

/**
 * Fine-pointer only cursor. A small coral dot follows the pointer instantly,
 * while a larger ring trails behind with easing and reacts to interactive targets.
 */
export default function CustomCursor() {
  const ringRef = useRef(null)
  const dotRef = useRef(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return undefined

    setEnabled(true)
    document.documentElement.classList.add('has-custom-cursor')

    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return undefined

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ringPos = { ...pos }
    let rafId = 0
    let visible = false
    let pressed = false
    let label = ''
    let mode = ''

    const render = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.16
      ringPos.y += (pos.y - ringPos.y) * 0.16
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${pressed ? 0.82 : 1})`
      rafId = requestAnimationFrame(render)
    }

    const setVisible = (next) => {
      if (visible === next) return
      visible = next
      ring.classList.toggle('is-visible', next)
      dot.classList.toggle('is-visible', next)
    }

    const onMove = (event) => {
      pos.x = event.clientX
      pos.y = event.clientY
      setVisible(true)
    }

    const onOver = (event) => {
      const target = event.target instanceof Element ? event.target : null
      const labelled = target?.closest('[data-cursor-label]')
      const interactive = target?.closest('a, button, [role="button"], [data-cursor]')

      label = labelled?.getAttribute('data-cursor-label') || ''
      mode = label ? 'label' : interactive ? 'link' : ''

      ring.classList.toggle('is-label', Boolean(label))
      ring.classList.toggle('is-link', mode === 'link')
      ring.dataset.label = label
      dot.classList.toggle('is-hidden', Boolean(mode))
    }

    const onLeave = () => setVisible(false)
    const onEnter = () => setVisible(true)
    const onDown = () => {
      pressed = true
      ring.classList.add('is-pressed')
    }
    const onUp = () => {
      pressed = false
      ring.classList.remove('is-pressed')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.documentElement.addEventListener('pointerenter', onEnter)
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.documentElement.removeEventListener('pointerenter', onEnter)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.classList.remove('has-custom-cursor')
      setEnabled(false)
    }
  }, [])

  if (!enabled) return null

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring"><span /></div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  )
}
