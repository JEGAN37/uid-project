import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getCurrentUser } from './store/slices/authSlice'

// Components
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import DonorDashboard from './pages/DonorDashboard'
import NgoDashboard from './pages/NgoDashboard'
import DonorForm from './pages/DonorForm'
import NgoProjectForm from './pages/NgoProjectForm'
import AdminAllocationForm from './pages/AdminAllocationForm'
import NgoImpactReportForm from './pages/NgoImpactReportForm'
import Analytics from './pages/Analytics'
import AdminUsers from './pages/AdminUsers'
import AdminProjects from './pages/AdminProjects'
import AdminImpactReports from './pages/AdminImpactReports'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && !isAuthenticated) {
      dispatch(getCurrentUser())
    }
  }, [dispatch, isAuthenticated])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
      
      {/* Protected Routes */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" />} />
        
        {/* Dashboard Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              {user?.role === 'admin' && <AdminDashboard />}
              {user?.role === 'donor' && <DonorDashboard />}
              {user?.role === 'ngo' && <NgoDashboard />}
            </ProtectedRoute>
          } 
        />
        
        {/* Form Routes */}
        <Route 
          path="/forms/donor" 
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <DonorForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/forms/ngo-project" 
          element={
            <ProtectedRoute allowedRoles={['ngo']}>
              <NgoProjectForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/forms/admin-allocation" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAllocationForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/forms/ngo-impact-report" 
          element={
            <ProtectedRoute allowedRoles={['ngo']}>
              <NgoImpactReportForm />
            </ProtectedRoute>
          } 
        />
        
        {/* Analytics Route */}
        <Route 
          path="/analytics" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Analytics />
            </ProtectedRoute>
          } 
        />
        
        {/* Admin Management Routes */}
        <Route 
          path="/admin/users" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/projects" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminProjects />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/impact-reports" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminImpactReports />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/fund-allocation" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminAllocationForm />
            </ProtectedRoute>
          } 
        />
      </Route>
      
      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
