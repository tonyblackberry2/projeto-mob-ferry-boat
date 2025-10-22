import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './stores/authStore'
import LoginPage from './pages/LoginPage'
import ScannerPage from './pages/ScannerPage'
import LoadingScreen from './components/LoadingScreen'

function App() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, []) // Removida a dependência checkAuth para evitar loops

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Routes>
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to="/scanner" replace /> : <LoginPage />} 
        />
        <Route 
          path="/scanner" 
          element={isAuthenticated ? <ScannerPage /> : <Navigate to="/login" replace />} 
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  )
}

export default App