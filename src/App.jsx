import { Routes, Route, NavLink, Link, useParams, useNavigate, useLocation } from 'react-router-dom'
import { ArrowUpRight, Compass, BookOpen, Heart, Instagram, Linkedin, Menu, X } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { posts } from './data'
import HeroScene from './three/HeroScene'
import TiltCard from './components/TiltCard'
import CustomCursor from './components/CustomCursor'
import AmbientBackground from './components/AmbientBackground'
import BackToTop from './components/BackToTop'
import ScrollProgress from './components/ScrollProgress'

/**
 * Adds .is-visible to every [data-reveal] element as it enters the viewport.
 * Re-runs whenever the rendered route changes so newly mounted pages animate too.
 */
function useScrollReveal(routeKey) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'))
    if (!nodes.length) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -7% 0px' }
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [routeKey])
}

function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <header className="header">
    <Link to="/" className="brand" onClick={close} data-cursor-label="Home"><span>margin</span></Link>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav nav-open' : 'nav'}>
      <NavLink to="/" end onClick={close}>Home</NavLink>
      <NavLink to="/about" onClick={close}>About</NavLink>
      <a className="nav-cta" href="#footer" onClick={close}><span>Let's connect</span></a>
    </nav>
  </header>
}

function Footer() {
  return <footer id="footer" className="footer">
    <div data-reveal="up"><p>Good ideas deserve<br/>a place to grow.</p></div>
    <div className="footer-right" data-reveal="up" style={{'--reveal-delay': '90ms'}}><span>© 2026 MARGIN STUDIO</span><div className="socials"><a href="https://www.instagram.com/" aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram/></a><a href="https://www.linkedin.com/" aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin/></a></div></div>
  </footer>
}

function PrimaryButton({ href, children, cursorLabel = 'Explore' }) {
  return <a href={href} className="primary-button" data-cursor-label={cursorLabel}><span>{children}</span></a>
}

function hideBrokenImage(event) {
  event.currentTarget.classList.add('is-missing')
}

function PostCard({ post, index }) {
  return <div className="post-card-reveal" data-reveal="card" style={{'--reveal-delay': `${index * 120}ms`}}>
    <TiltCard as={Link} to={`/posts/${post.slug}`} className="post-card" data-cursor-label="Read story" maxTilt={7}>
      <span className="post-card-glow" aria-hidden="true" />
      <div className="post-image-wrap" data-category={post.category}><img src={post.image} alt="" className="post-image" loading="lazy" onError={hideBrokenImage}/><span className="post-card-index">0{index + 1}</span></div>
      <div className="post-meta"><span>{post.category}</span><span>{post.date}</span></div>
      <h3>{post.title}</h3><p>{post.excerpt}</p>
      <span className="read-link"><span>Read story</span></span>
    </TiltCard>
  </div>
}

function Home() {
  return <>
    <main>
      <section className="hero section-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"></span> A JOURNAL FOR THE CURIOUS</div>
          <h1>Stories that<br/><em>move</em> ideas <span className="hero-star">✳</span><br/>forward.</h1>
          <p className="hero-description">A little space for fresh perspectives, thoughtful design, and the things that make us look twice.</p>
          <PrimaryButton href="#stories">Explore stories</PrimaryButton>
          <div className="hero-note"><span className="note-line"></span><span>THOUGHTFUL BY NATURE. CURIOUS BY DESIGN.</span></div>
        </div>
        <div className="hero-art" role="img" aria-label="A three-dimensional gyroscope sculpture with coral, sage and pearl rings orbiting a faceted dark green gem, with floating geometric objects that respond to your cursor">
          <HeroScene/>
        </div>
      </section>
      <section className="intro-strip" data-reveal="up"><span>01 / THE JOURNAL</span><p>Curiosity is a <em>starting point.</em></p><span>SCROLL TO DISCOVER ↓</span></section>
      <section id="stories" className="stories section-shell">
        <div className="section-heading">
          <div data-reveal="up"><div className="eyebrow">THE LATEST PERSPECTIVES</div><h2>Fresh from<br/><em>the journal.</em></h2></div>
          <p data-reveal="up" style={{'--reveal-delay': '120ms'}}>Ideas, observations and small discoveries<br/>worth spending a little time with.</p>
        </div>
        <div className="post-grid">{posts.map((post, i) => <PostCard key={post.id} post={post} index={i}/>)}</div>
      </section>
      <section className="quote-band">
        <span className="quote-band-orb orb-a" aria-hidden="true"></span><span className="quote-band-orb orb-b" aria-hidden="true"></span>
        <span className="quote-symbol" data-reveal="scale">“</span>
        <p data-reveal="up" style={{'--reveal-delay': '100ms'}}>Stay open to the things<br/>you haven't noticed <em>yet.</em></p>
        <span className="quote-caption" data-reveal="up" style={{'--reveal-delay': '200ms'}}>A MARGIN REMINDER</span>
      </section>
    </main>
    <Footer/>
  </>
}

function About() {
  const values = [
    { n: '01', title: 'Curiosity first', text: 'We follow interesting questions, even when the answers are not obvious yet.', Icon: Compass },
    { n: '02', title: 'Thought over noise', text: 'We value clarity, craft and the kind of ideas that stay with you.', Icon: BookOpen },
    { n: '03', title: 'Always human', text: 'Every story starts with people, their perspectives and their experiences.', Icon: Heart },
  ]
  return <>
    <main className="inner-page section-shell">
      <div className="eyebrow"><span className="eyebrow-dot"></span> A LITTLE ABOUT US</div>
      <div className="about-hero"><h1>We believe in<br/><em>looking closer.</em></h1><div className="about-lead"><p>Margin is an independent journal exploring the ideas, details and creative turns that make everyday life more interesting.</p><span>SCROLL TO KNOW US ↓</span></div></div>
      <div className="about-image" data-reveal="clip" data-category="STUDIO"><img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=85" alt="A calm, sunlit creative workspace" onError={hideBrokenImage}/><span>OUR SPACE FOR OPEN IDEAS — 2026</span></div>
      <div className="about-values">
        <div data-reveal="left"><div className="eyebrow">OUR POINT OF VIEW</div><h2>Make room for<br/><em>better questions.</em></h2></div>
        <div className="value-list">
          {values.map(({ n, title, text, Icon }, i) => <article key={n} data-reveal="up" style={{'--reveal-delay': `${i * 110}ms`}}><span>{n}</span><div><h3>{title}</h3><p>{text}</p></div><Icon/></article>)}
        </div>
      </div>
      <div className="about-cta" data-reveal="up"><p>Have a thought worth sharing?</p><PrimaryButton href="mailto:hello@margin.example" cursorLabel="Say hello">Say hello</PrimaryButton></div>
    </main>
    <Footer/>
  </>
}

function PostDetails() {
  const { slug } = useParams()
  const post = posts.find(item => item.slug === slug)
  const navigate = useNavigate()
  if (!post) return <NotFound/>
  return <>
    <main className="article-page section-shell">
      <button className="back-link" onClick={() => navigate(-1)}>← Back to journal</button>
      <div className="article-head"><div className="eyebrow">{post.category} <span className="eyebrow-dot"></span> {post.date}</div><h1>{post.title}</h1><p>{post.excerpt}</p><div className="author"><div className="author-avatar">{post.author.split(' ').map(n => n[0]).join('')}</div><div><strong>{post.author}</strong><span>{post.role} · {post.read}</span></div></div></div>
      <div className="article-cover" data-reveal="clip" data-category={post.category}><img src={post.image} alt={post.title} onError={hideBrokenImage}/></div>
      <article className="article-body"><div className="article-side">A MARGIN STORY<br/>NO. {post.id}</div><div>{post.body.map((para, i) => <p key={i} data-reveal="up" style={{'--reveal-delay': `${i * 90}ms`}}>{para}</p>)}<div className="article-end">— END OF STORY —</div></div></article>
      <div className="next-story" data-reveal="up"><div><span className="eyebrow">KEEP EXPLORING</span><h2>There's more<br/><em>to discover.</em></h2></div><Link to="/" className="round-link" aria-label="Back to home" data-cursor-label="Home"><ArrowUpRight/></Link></div>
    </main>
    <Footer/>
  </>
}

function NotFound() {
  return <><main className="not-found section-shell"><span className="error-code">404</span><div className="eyebrow"><span className="eyebrow-dot"></span> WRONG TURN, GOOD STORY?</div><h1>This page took<br/><em>another route.</em></h1><p>The page you're looking for may have moved, or it might never have existed.</p><Link to="/" className="primary-button" data-cursor-label="Home"><span>Back to home</span></Link><div className="notfound-orbit"></div></main><Footer/></>
}

/**
 * Handles route changes with a curtain wipe. The outgoing route stays mounted
 * under the curtain until it fully covers the viewport, then the new page is
 * swapped in, scrolled to the top and revealed as the curtain lifts.
 */
function AnimatedRoutes() {
  const location = useLocation()
  const [displayLocation, setDisplayLocation] = useState(location)
  const [stage, setStage] = useState('idle')
  const displayKeyRef = useRef(location.pathname + location.search)
  const timersRef = useRef([])

  useEffect(() => {
    const nextKey = location.pathname + location.search
    if (nextKey === displayKeyRef.current) return undefined

    const clearTimers = () => {
      timersRef.current.forEach((timer) => clearTimeout(timer))
      timersRef.current = []
    }
    clearTimers()

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      displayKeyRef.current = nextKey
      setDisplayLocation(location)
      window.scrollTo(0, 0)
      return undefined
    }

    setStage('covering')
    const swapTimer = setTimeout(() => {
      displayKeyRef.current = nextKey
      setDisplayLocation(location)
      window.scrollTo(0, 0)
      setStage('revealing')
      const endTimer = setTimeout(() => setStage('idle'), 760)
      timersRef.current.push(endTimer)
    }, 460)
    timersRef.current.push(swapTimer)

    return clearTimers
  }, [location])

  const routeKey = displayLocation.pathname + displayLocation.search
  useScrollReveal(routeKey)

  return <>
    <PageTransition stage={stage}/>
    <div className="route-stage" key={routeKey}>
      <Routes location={displayLocation}>
        <Route path="/" element={<Home/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/posts/:slug" element={<PostDetails/>}/>
        <Route path="*" element={<NotFound/>}/>
      </Routes>
    </div>
  </>
}

function PageTransition({ stage }) {
  return <div className={`page-transition is-${stage}`} aria-hidden="true">
    <div className="transition-panel">
      <span className="transition-orbit" aria-hidden="true"><i /></span>
      <span className="transition-label">Turning the page</span>
      <span className="transition-rule"><i /></span>
    </div>
  </div>
}

export default function App() {
  useEffect(() => { document.documentElement.classList.add('ready') }, [])
  return <div className="app">
    <AmbientBackground/>
    <ScrollProgress/>
    <div className="site-frame">
      <Header/>
      <AnimatedRoutes/>
    </div>
    <BackToTop/>
    <CustomCursor/>
  </div>
}
