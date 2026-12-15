import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import logo from '../assets/logo.jpeg'
import { sections, scrollToSection } from '../siteSections.js'

const GITHUB_REPO_URL = 'https://github.com/shebuilds-tn/SheBuilds-website'

const capsuleBaseClass = [
  'rounded-full border-2 border-ink font-body text-ink shadow-brutal-sm',
  'transition motion-reduce:transition-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
].join(' ')

const inactiveCapsuleClass = 'bg-surface hover:bg-accent-alt/20 focus-visible:bg-accent-alt/20'

// Each link is its own brutal pill button: teal when active, white otherwise; presses into its shadow
// In the mobile menu every pill is the same full-width (capped), 44px+ tall box with centred text
const linkClass = (isActive, mobile) =>
  [
    mobile ? 'flex w-full min-h-11 items-center justify-center text-center' : 'inline-block',
    'px-5 py-2',
    capsuleBaseClass,
    isActive ? 'bg-accent-alt' : inactiveCapsuleClass,
  ].join(' ')

const githubCapsuleClass = [
  'inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap',
  'sm:h-auto sm:w-auto sm:px-5 sm:py-2',
  capsuleBaseClass,
  inactiveCapsuleClass,
].join(' ')

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5 shrink-0"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef(null)
  const sentinelRef = useRef(null)
  const buttonRef = useRef(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // On dedicated routes (/events, /chapters, /merch) keep that pill active; elsewhere scroll position decides
  const current = pathname.startsWith('/merch')
    ? 'merch'
    : pathname === '/events' || pathname === '/chapters'
      ? 'events'
      : active

  // Publish the rendered navbar height as --nav-height (drives html scroll-padding-top and
  // section min-height). Measured, not hardcoded: it differs between desktop and mobile.
  // The mobile panel is absolutely positioned, so opening it doesn't change this.
  useLayoutEffect(() => {
    const nav = navRef.current
    const publish = () => document.documentElement.style.setProperty('--nav-height', `${nav.offsetHeight}px`)
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [])

  // "Scrolled" state once a 20px sentinel at the top of the page leaves the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [])

  // Active section = whichever section crosses a thin band at the middle of the viewport.
  // Sections are at least a screen tall, so exactly one is always in the band.
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean)
    if (!els.length) return
    const inBand = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inBand.add(e.target.id) : inBand.delete(e.target.id)))
        const current = sections.find((s) => inBand.has(s.id))
        if (!current) return
        setActive(current.id)
        if (window.location.hash !== `#${current.id}`) {
          history.replaceState(history.state, '', `#${current.id}`)
        }
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  // Escape closes the mobile menu and returns focus to the toggle
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Real #anchors work without JS; with JS we smooth-scroll and replace (not push) the hash.
  // Off the home page (All events, blogs) we go to /#id without a reload; Home then scrolls there.
  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    if (pathname === '/') scrollToSection(id)
    else navigate({ pathname: '/', hash: `#${id}` })
  }

  const renderLinks = (mobile = false) =>
    sections.map(({ id, label, to }) => (
      <li key={id} className={mobile ? 'w-full max-w-xs' : undefined}>
        {to ? (
          <Link
            to={to}
            onClick={() => setOpen(false)}
            aria-current={current === id ? 'page' : undefined}
            className={linkClass(current === id, mobile)}
          >
            {label}
          </Link>
        ) : (
          <a href={`/#${id}`} onClick={(e) => go(e, id)} aria-current={current === id ? 'true' : undefined} className={linkClass(current === id, mobile)}>
            {label}
          </a>
        )}
      </li>
    ))

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-0 left-0 h-5 w-px pointer-events-none" />

      {/* Border is always 1px (transparent at rest) so the scrolled state causes no layout shift */}
      <nav
        ref={navRef}
        className={`sticky top-0 z-50 bg-background border-b transition motion-reduce:transition-none ${
          scrolled ? 'border-ink shadow-brutal-sm' : 'border-transparent'
        }`}
      >
        <div className="flex items-center justify-between px-12 py-4">
          <a href="/#home" onClick={(e) => go(e, 'home')} className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
            {/* Logo PNG has a white background; multiply blends it into the page color */}
            <img src={logo} alt="SheBuilds home" className="h-12 md:h-14 w-auto mix-blend-multiply" />
          </a>

          <ul className="hidden navbar:flex items-center gap-3">{renderLinks()}</ul>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View SheBuilds website source on GitHub"
              className={githubCapsuleClass}
            >
              <GitHubIcon />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
              className="navbar:hidden font-body text-ink border-2 border-ink rounded-lg px-3 py-1 shadow-brutal-sm transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        {/* Drops down over the page (absolute) so opening it doesn't push content */}
        {open && (
          <ul
            id="mobile-nav"
            className="navbar:hidden absolute inset-x-0 top-full flex flex-col items-center gap-3 bg-surface border-y border-ink px-12 py-6"
          >
            {renderLinks(true)}
          </ul>
        )}
      </nav>
    </>
  )
}

export default Navbar
