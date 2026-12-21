import { useMemo } from 'react'
import { getEventStats } from './loadEvents.js'

/**
 * Compact neobrutalist summary strip showing aggregated chapter & event counts
 * across Tamil Nadu. Rendered above the filters in Events and AllEvents.
 */
export default function EventStatsBar({ filteredCount, isFiltered = false }) {
  const stats = useMemo(() => getEventStats(), [])

  const items = [
    { label: 'Active Chapters', value: stats.totalChapters, accent: true },
    { label: 'Cities', value: stats.totalCities },
    { label: 'Total Events', value: stats.totalEvents },
    {
      label: isFiltered ? 'Matching' : 'Upcoming',
      value: isFiltered ? filteredCount : stats.upcomingEvents,
      accent: isFiltered || stats.upcomingEvents > 0,
    },
  ]

  return (
    <div
      aria-label="Community event summary"
      className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {items.map(({ label, value, accent }) => (
        <div
          key={label}
          className="rounded-2xl border-2 border-ink bg-surface px-4 py-3 shadow-brutal-sm"
        >
          <p className="font-body text-xs font-bold uppercase tracking-wider text-muted">
            {label}
          </p>
          <p
            className={`mt-0.5 font-display text-2xl font-bold ${
              accent ? 'text-primary' : 'text-ink'
            }`}
          >
            {value}
          </p>
        </div>
      ))}
    </div>
  )
}

