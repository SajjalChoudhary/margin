import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'

const RADIUS = 22
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** Floating back-to-top control with a live scroll-progress ring. */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  const circleRef = useRef(null)
  const visibleRef = useRef(false)

  useEffect(() => {
    let rafId = 0
    const update = () => {
      rafId = 0
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const progress = Math.min(Math.max(window.scrollY / scrollable, 0), 1)
      const nextVisible = window.scrollY > 520
      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible
        setVisible(nextVisible)
      }
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - progress)}`
      }
    }
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`back-to-top${visible ? ' is-visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      data-cursor-label="Top"
    >
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <circle className="btt-track" cx="26" cy="26" r={RADIUS} />
        <circle
          ref={circleRef}
          className="btt-progress"
          cx="26"
          cy="26"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <ArrowUp size={17} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}
