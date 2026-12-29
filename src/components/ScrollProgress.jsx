import { useEffect, useRef } from 'react'

/** Thin reading-progress rule pinned to the top of the viewport. */
export default function ScrollProgress() {
  const barRef = useRef(null)

  useEffect(() => {
    let rafId = 0
    const update = () => {
      rafId = 0
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const progress = Math.min(Math.max(window.scrollY / scrollable, 0), 1)
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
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

  return <div className="scroll-progress" aria-hidden="true"><span ref={barRef} /></div>
}
