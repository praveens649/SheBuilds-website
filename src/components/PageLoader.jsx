// Shown while a page's code is downloading (see the lazy imports in App.jsx)
export default function PageLoader() {
  return (
    <div role="status" aria-live="polite" className="flex justify-center px-6 py-24">
      <p className="font-body text-lg text-muted">Loading…</p>
    </div>
  )
}