import { useEffect, useRef, useState } from 'react'
import './Gallery.css'

// Match the original filenames so adding or reordering photos keeps descriptions with them.
const ALTS = {
  '01.webp': 'Attendees pose on stage in front of the Code & Connect 3.0 banner.',
  '02.webp': 'Community members gather for a group photo under lanterns and gold drapes.',
  '03.webp': 'Teams face the panel on stage at the SheBuilds Chennai × CCCL Hack.',
  '06.webp': 'Four attendees kneel in front of the meetup group beneath hanging lights.',
  '07.webp': 'Teams work together on laptops at tables across a red-carpeted hall.',
  '08.webp': 'A crowd fills the front of the auditorium for a photo taken from the stage.',
  '11.webp': 'Two speakers lead a discussion with a small group in an office.',
}

// Every image in src/assets/gallery/, sorted by file name, at most 10. The photos there are
// WebP made by scripts/optimize-gallery.mjs (longest side 1200px); run it after adding a JPG or
// PNG. Upper-case extensions are listed because the glob is case-sensitive. HEIC is left out
// on purpose: most browsers can't display it.
const modules = import.meta.glob(
  '/src/assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
)
const IMAGES = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b))
  .slice(0, 10)
  .map(([path, src]) => ({ src, alt: ALTS[path.split('/').pop()] ?? '' }))

const buttonClass = [
  'inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full',
  'border-2 border-ink font-bold text-ink shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
].join(' ')

// The list is rendered twice so the track can loop from 0 to -50% without a jump.
// The second copy is hidden from screen readers and has empty alt text.
function Cards({ duplicate = false, onOpen }) {
  return (
    <ul className="gallery__list" aria-hidden={duplicate ? 'true' : undefined}>
      {IMAGES.map(({ src, alt }, index) => (
        <li key={src} className="gallery__card">
          {/* View all is the stationary keyboard entry point, even when a card is offscreen. */}
          <button
            type="button"
            tabIndex={-1}
            aria-haspopup="dialog"
            aria-label={alt ? undefined : `View photo ${index + 1}`}
            className="block h-full cursor-zoom-in"
            onClick={() => onOpen(index)}
          >
            <img
              className="gallery__img"
              src={src}
              alt={duplicate ? '' : alt}
              width="400"
              height="300"
              loading="lazy"
              decoding="async"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}

function PhotoViewer({ initialIndex, onClose }) {
  const [index, setIndex] = useState(initialIndex)
  const viewer = useRef(null)
  const photo = useRef(null)
  const touch = useRef(null)

  useEffect(() => {
    viewer.current.showModal()
    // A fast horizontal fling can consume the next tap. Keep vertical scroll and pinch zoom native.
    const image = photo.current
    function onMove(event) {
      const start = touch.current
      if (!start || event.touches.length !== 1 || !event.cancelable) return
      const { clientX, clientY } = event.touches[0]
      if (Math.abs(clientX - start.clientX) > Math.abs(clientY - start.clientY)) event.preventDefault()
    }
    image.addEventListener('touchmove', onMove, { passive: false })
    return () => image.removeEventListener('touchmove', onMove)
  }, [])

  function step(delta) {
    setIndex((i) => (i + delta + IMAGES.length) % IMAGES.length)
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft') step(-1)
    else if (event.key === 'ArrowRight') step(1)
    else if (event.key === 'Home') setIndex(0)
    else if (event.key === 'End') setIndex(IMAGES.length - 1)
    else return
    event.preventDefault()
  }

  function onTouchEnd(event) {
    if (!touch.current) return
    const dx = event.changedTouches[0].clientX - touch.current.clientX
    const dy = event.changedTouches[0].clientY - touch.current.clientY
    touch.current = null
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
  }

  return (
    <dialog
      ref={viewer}
      aria-label="Community moments"
      aria-describedby="gallery-caption"
      closedby="any"
      onClose={onClose}
      onKeyDown={onKeyDown}
      className="gallery__viewer m-auto rounded-lg border-2 border-ink bg-background p-3 text-ink shadow-brutal-lg backdrop:bg-ink/80 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">Community moments</h4>
        <button type="button" className={`${buttonClass} bg-accent`} aria-label="Close viewer" onClick={() => viewer.current.close()}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.5">
            <path d="M4 4l12 12M4 16L16 4" />
          </svg>
        </button>
      </div>
      <figure>
        <img
          ref={photo}
          className="gallery__full rounded-md border-2 border-ink bg-ink"
          src={IMAGES[index].src}
          alt={IMAGES[index].alt}
          onTouchStart={(e) => { touch.current = e.touches.length === 1 ? e.touches[0] : null }}
          onTouchCancel={() => { touch.current = null }}
          onTouchEnd={onTouchEnd}
        />
        <figcaption id="gallery-caption" aria-live="polite" aria-atomic="true" className="sr-only">
          Photo {index + 1} of {IMAGES.length}.{IMAGES[index].alt ? ` ${IMAGES[index].alt}` : ''}
        </figcaption>
      </figure>
      <div className="mt-4 flex items-center justify-center gap-5">
        <button type="button" className={`${buttonClass} bg-accent-alt text-2xl`} aria-label="Previous photo" onClick={() => step(-1)}>
          ←
        </button>
        <span aria-hidden="true" className="font-bold tabular-nums">{index + 1} / {IMAGES.length}</span>
        <button type="button" className={`${buttonClass} bg-accent-alt text-2xl`} aria-label="Next photo" onClick={() => step(1)}>
          →
        </button>
      </div>
    </dialog>
  )
}

export default function Gallery() {
  const [paused, setPaused] = useState(false)
  const [index, setIndex] = useState(null)
  const browse = useRef(null)
  if (IMAGES.length === 0) return null

  function openPhoto(i) {
    // The dialog restores focus here on close, even if the tapped card has moved.
    browse.current.focus({ preventScroll: true })
    setIndex(i)
  }

  return (
    <section
      className="gallery"
      aria-label="Photo gallery"
      style={{ '--gallery-count': IMAGES.length }}
    >
      <div className="gallery__head flex flex-wrap items-center gap-3">
        <h3 className="about__heading">Community moments</h3>
        <div className="flex gap-3 sm:ml-auto">
          <button
            ref={browse}
            type="button"
            aria-haspopup="dialog"
            onClick={() => openPhoto(0)}
            className={`${buttonClass} bg-surface px-4`}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z" />
            </svg>
            View all {IMAGES.length}<span className="sr-only"> photos</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            className={`${buttonClass} w-32 bg-accent-alt px-4 motion-reduce:hidden`}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d={paused ? 'M3 1v14l12-7z' : 'M3 2h4v12H3zM9 2h4v12H9z'} />
            </svg>
            {paused ? 'Resume' : 'Pause'}
            <span className="sr-only">gallery</span>
          </button>
        </div>
      </div>

      <div className="gallery__viewport">
        <div className="gallery__track" data-paused={paused || index !== null}>
          <Cards onOpen={openPhoto} />
          <Cards duplicate onOpen={openPhoto} />
        </div>
      </div>

      {index !== null && <PhotoViewer initialIndex={index} onClose={() => setIndex(null)} />}
    </section>
  )
}
