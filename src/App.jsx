import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getToken } from './api/superadminApi'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import OverviewPage from './pages/OverviewPage'
import TenantsPage from './pages/TenantsPage'
import TenantDetailPage from './pages/TenantDetailPage'
import ScreensPage from './pages/ScreensPage'
import FreeStreamerPage from './pages/FreeStreamerPage'
import EnquiriesPage from './pages/EnquiriesPage'
import ScreenDetailPage from './pages/ScreenDetailPage'
import ContentsPage from './pages/ContentsPage'
import PlansPage from './pages/PlansPage'
import SubscriptionsPage from './pages/SubscriptionsPage'

function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<OverviewPage />} />
          <Route path="/tenants" element={<TenantsPage />} />
          <Route path="/tenants/:id" element={<TenantDetailPage />} />
          <Route path="/freestreamer" element={<FreeStreamerPage />} />
          <Route path="/enquiries" element={<EnquiriesPage />} />
          <Route path="/screens" element={<ScreensPage />} />
          <Route path="/screens/:id" element={<ScreenDetailPage />} />
          <Route path="/contents" element={<ContentsPage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
