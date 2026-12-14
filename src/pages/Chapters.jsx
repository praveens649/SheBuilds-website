import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import ContributeBox from '../components/ContributeBox.jsx'
import { pillClass } from '../components/filterStyles.js'
import usePageTitle from '../components/usePageTitle.js'
import { ADD_EVENT_URL } from '../sections/events/eventsData.js'
import { formatEventStart } from '../sections/events/eventDates.js'
import { getChapterDirectory } from '../sections/events/loadEvents.js'
import { prefersReducedMotion } from '../siteSections.js'

const ADD_CHAPTER_URL = `${ADD_EVENT_URL}/blob/main/docs/add-chapter.md`
const START_CHAPTER_EMAIL =
  'mailto:team@shebuildschennai.in?subject=Start%20a%20SheBuilds%20Chapter'

export default function Chapters() {
  usePageTitle('Chapters — Tamil Nadu')
  const now = useMemo(() => new Date(), [])
  const { chapters, cities, stats } = useMemo(() => getChapterDirectory(now), [now])

  const [selectedCity, setSelectedCity] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'auto' })
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return chapters.filter((ch) => {
      if (selectedCity && ch.cityId !== selectedCity) return false
      if (!q) return true
      return (
        ch.name.toLowerCase().includes(q) ||
        (ch.college && ch.college.toLowerCase().includes(q)) ||
        ch.city.toLowerCase().includes(q)
      )
    })
  }, [chapters, selectedCity, query])

  return (
    <section
      aria-labelledby="chapters-heading"
      className="px-6 pt-8 pb-24 md:px-12 max-sm:px-4"
    >
      <Link
        to={{ pathname: '/', hash: '#events' }}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-sm font-body font-bold text-ink no-underline underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span aria-hidden="true">←</span> Back to events
      </Link>

      <div className="mt-2 mb-8 max-w-3xl">
        <h1 id="chapters-heading" className="about__heading">
          Tamil Nadu Chapters
        </h1>
        <p className="font-body text-base md:text-lg text-muted leading-relaxed">
          City and college chapters building spaces for women in tech across Tamil Nadu. Pick a
          chapter to explore its meetups, workshops, and hackathons.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-brutal-sm">
          <p className="font-body text-xs font-bold uppercase tracking-wider text-muted">
            Active Chapters
          </p>
          <p className="font-display text-3xl font-bold text-primary mt-1">{stats.totalChapters}</p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-brutal-sm">
          <p className="font-body text-xs font-bold uppercase tracking-wider text-muted">
            Cities
          </p>
          <p className="font-display text-3xl font-bold text-ink mt-1">{stats.totalCities}</p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-brutal-sm">
          <p className="font-body text-xs font-bold uppercase tracking-wider text-muted">
            Total Events
          </p>
          <p className="font-display text-3xl font-bold text-ink mt-1">{stats.totalEvents}</p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-surface p-4 shadow-brutal-sm">
          <p className="font-body text-xs font-bold uppercase tracking-wider text-muted">
            Upcoming
          </p>
          <p className="font-display text-3xl font-bold text-primary mt-1">{stats.upcomingEvents}</p>
        </div>
      </div>

      {/* Search + city filter pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter chapters by city">
          <button
            type="button"
            aria-pressed={selectedCity === ''}
            onClick={() => setSelectedCity('')}
            className={pillClass(selectedCity === '')}
          >
            All cities ({chapters.length})
          </button>
          {cities.map((c) => (
            <button
              key={c.cityId}
              type="button"
              aria-pressed={selectedCity === c.cityId}
              onClick={() => setSelectedCity(c.cityId)}
              className={pillClass(selectedCity === c.cityId)}
            >
              {c.city} ({c.chapterCount})
            </button>
          ))}
        </div>

        <label className="w-full md:w-72">
          <span className="sr-only">Search chapters</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search college or city..."
            className="w-full rounded-full border-2 border-ink bg-surface px-4 py-2 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
        </label>
      </div>

      {/* Chapters grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {filtered.map((ch) => (
            <article
              key={ch.id}
              className="flex flex-col justify-between rounded-2xl border-2 border-ink bg-surface p-6 shadow-brutal"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="rounded-full border-2 border-ink bg-accent-alt px-3 py-0.5 font-body text-xs font-bold text-ink">
                    {ch.city}
                  </span>
                  <span className="rounded-full border-2 border-ink bg-background px-3 py-0.5 font-body text-xs font-bold text-ink">
                    {ch.college ? 'College Chapter' : 'Core Team'}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold text-primary leading-snug">
                  {ch.name}
                </h2>
                {ch.college && ch.college !== ch.name && (
                  <p className="font-body text-sm text-muted mt-1">{ch.college}</p>
                )}

                <div className="flex flex-wrap gap-3 mt-4 font-body text-sm font-bold text-ink">
                  <span>
                    {ch.eventCount} {ch.eventCount === 1 ? 'event' : 'events'}
                  </span>
                  {ch.upcomingCount > 0 && (
                    <span className="text-primary">· {ch.upcomingCount} upcoming</span>
                  )}
                </div>

                {ch.formats.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {ch.formats.map((fmt) => (
                      <span
                        key={fmt}
                        className="rounded-full border border-ink bg-background px-2.5 py-0.5 font-body text-xs text-ink"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                )}

                {ch.highlightEvent && (
                  <div className="mt-4 rounded-xl border-2 border-ink bg-background p-3">
                    <p className="font-body text-xs font-bold uppercase tracking-wider text-muted">
                      {ch.highlightIsUpcoming ? 'Next Event' : 'Latest Event'}
                    </p>
                    <p className="font-display text-sm font-bold text-ink mt-0.5 line-clamp-1">
                      {ch.highlightEvent.title}
                    </p>
                    {ch.highlightEvent.start && (
                      <p className="font-body text-xs text-muted mt-0.5">
                        {formatEventStart(ch.highlightEvent.start, now)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t-2 border-ink flex items-center justify-between gap-3">
                <Link
                  to={`/events?chapter=${encodeURIComponent(ch.id)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-primary px-5 py-2 font-body text-sm font-bold text-surface shadow-brutal-sm transition motion-reduce:transition-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none hover:bg-primary-dark"
                >
                  View events <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-ink bg-surface p-8 text-center shadow-brutal mb-14">
          <p className="font-display text-xl font-bold text-ink">No matching chapters found</p>
          <p className="font-body text-sm text-muted mt-1">
            Try clearing your search or selecting All cities.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCity('')
              setQuery('')
            }}
            className="mt-4 rounded-full border-2 border-ink bg-accent-alt px-5 py-2 font-body text-sm font-bold text-ink shadow-brutal-sm transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            Reset filters
          </button>
        </div>
      )}

      <ContributeBox
        title="Want to start a SheBuilds chapter at your college?"
        titleAs="h2"
        text="Register your college with a pull request — no coding needed — or reach out to the core team."
        linkLabel="Add a chapter on GitHub"
        href={ADD_CHAPTER_URL}
        secondaryLabel="Email the team"
        secondaryHref={START_CHAPTER_EMAIL}
        tone="teal"
      />
    </section>
  )
}
