import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { ChatPage } from './pages/ChatPage'
import { DocsPage } from './pages/DocsPage'
import { DocumentAssistantPage } from './pages/DocumentAssistantPage'
import { ImageGenerationPage } from './pages/ImageGenerationPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { VerifyOTPPage } from './pages/VerifyOTPPage'
import { WorkspaceLayout } from './pages/WorkspaceLayout'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-otp" element={<VerifyOTPPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route element={<WorkspaceLayout />}>
            <Route path="/" element={<ChatPage />} />
            <Route path="/images" element={<ProtectedRoute><ImageGenerationPage /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute><DocumentAssistantPage /></ProtectedRoute>} />
            <Route path="/docs" element={<DocsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
