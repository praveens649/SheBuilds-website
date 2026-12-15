import { Suspense } from 'react'
import PageLoader from './PageLoader.jsx'
import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'

function Layout() {
  // A new key per page resets the error boundary when the visitor navigates away
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
               <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  )
}

export default Layout
