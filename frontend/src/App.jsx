import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Galeria from './pages/Galeria'
import SaberDetail from './pages/SaberDetail'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import ContentUpload from './pages/ContentUpload'
import './App.css'

function PrivateRoute({ children, redirectTo = '/admin/login' }) {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('bv_token') : null
  if (!token) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{ from: { pathname: window.location.pathname } }}
      />
    )
  }
  return children
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/galeria" element={<Galeria />} />
        <Route path="/saber/:id" element={<SaberDetail />} />
        <Route
          path="/subir"
          element={
            <PrivateRoute>
              <ContentUpload />
            </PrivateRoute>
          }
        />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute>
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
