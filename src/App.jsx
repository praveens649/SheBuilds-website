import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import Layout from './components/Layout.jsx'
import PageLoader from './components/PageLoader.jsx'
import Home from './pages/Home.jsx'
import AllBlogs from './pages/AllBlogs.jsx'
import AllEvents from './pages/AllEvents.jsx'
import BlogPost from './pages/BlogPost.jsx'
import Chapters from './pages/Chapters.jsx'
import NotFound from './pages/NotFound.jsx'
import { MerchProvider } from './merch/store.jsx'
import { sections } from './siteSections.js'

// Merch and admin pages load only when someone opens them, so visitors to the
// main page don't download the store and admin portal code.
const MerchLayout = lazy(() => import('./pages/merch/MerchLayout.jsx'))
const MerchHome = lazy(() => import('./pages/merch/MerchHome.jsx'))
const MerchProducts = lazy(() => import('./pages/merch/MerchProducts.jsx'))
const MerchProductDetail = lazy(() => import('./pages/merch/MerchProductDetail.jsx'))
const MerchCart = lazy(() => import('./pages/merch/MerchCart.jsx'))
const MerchCheckout = lazy(() => import('./pages/merch/MerchCheckout.jsx'))
const MerchOrderConfirmation = lazy(() => import('./pages/merch/MerchOrderConfirmation.jsx'))
const MerchOrderTrack = lazy(() => import('./pages/merch/MerchOrderTrack.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'))
const AdminOrderDetail = lazy(() => import('./pages/admin/AdminOrderDetail.jsx'))
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts.jsx'))
const AdminProductForm = lazy(() => import('./pages/admin/AdminProductForm.jsx'))
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories.jsx'))
const AdminCoupons = lazy(() => import('./pages/admin/AdminCoupons.jsx'))
const AdminDeliveryMethods = lazy(() => import('./pages/admin/AdminDeliveryMethods.jsx'))
const AdminReports = lazy(() => import('./pages/admin/AdminReports.jsx'))

// Single scrolling page at "/". The old routed URLs (/about, /join, ...) redirect
// to their anchor section so existing links and bookmarks still land correctly.
// /events and /merch are dedicated public pages; /admin is a separate private portal.
function App() {
  return (
    <MerchProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {sections
            .filter((s) => s.id !== 'home' && s.id !== 'events' && !s.to)
            .map((s) => (
              <Route
                key={s.id}
                path={s.id}
                element={<Navigate to={{ pathname: '/', hash: `#${s.id}` }} replace />}
              />
            ))}
          <Route path="events" element={<AllEvents />} />
          <Route path="chapters" element={<Chapters />} />
          <Route path="blogs/all" element={<AllBlogs />} />
          <Route path="blogs/:slug" element={<BlogPost />} />

          <Route path="merch" element={<MerchLayout />}>
            <Route index element={<MerchHome />} />
            <Route path="products" element={<MerchProducts />} />
            <Route path="products/:slug" element={<MerchProductDetail />} />
            <Route path="cart" element={<MerchCart />} />
            <Route path="checkout" element={<MerchCheckout />} />
            <Route path="track" element={<MerchOrderTrack />} />
            <Route path="order/:id" element={<MerchOrderTrack />} />
            <Route path="order/:id/confirmation" element={<MerchOrderConfirmation />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Separate private admin portal (no public header, footer, or partners) */}
        <Route path="admin" element={<Suspense fallback={<PageLoader />}>
          <AdminLayout />
        </Suspense>}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id" element={<AdminProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="delivery-methods" element={<AdminDeliveryMethods />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
      </Routes>
    </MerchProvider>
  )
}

export default App
