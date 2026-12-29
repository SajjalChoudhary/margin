import { useCallback, useEffect, useRef } from 'react'

/**
 * Wraps any element (Link, article, div) with a cursor-following 3D tilt and a
 * spotlight position exposed as CSS custom properties.
 */
export default function TiltCard({ as: Tag = 'div', className = '', children, maxTilt = 7, ...rest }) {
  const ref = useRef(null)
  const frameRef = useRef(0)

  useEffect(() => () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current)
  }, [])

  const onPointerMove = useCallback((event) => {
    if (event.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    const x = Math.min(Math.max(px, 0), 1)
    const y = Math.min(Math.max(py, 0), 1)

    if (frameRef.current) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0
      el.style.setProperty('--rx', `${((0.5 - y) * maxTilt).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${((x - 0.5) * maxTilt).toFixed(2)}deg`)
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      el.classList.add('is-tilting')
    })
  }, [maxTilt])

  const onPointerLeave = useCallback(() => {
    const el = ref.current
    if (!el) return
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = 0
    }
    el.classList.remove('is-tilting')
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--mx', '50%')
    el.style.setProperty('--my', '50%')
  }, [])

  return (
    <Tag
      ref={ref}
      className={`tilt-card ${className}`.trim()}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerLeave}
      {...rest}
    >
      {children}
    </Tag>
  )
}
