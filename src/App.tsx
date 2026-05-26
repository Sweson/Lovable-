import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/ProtectedRoute';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import NewWorkshop from '@/pages/NewWorkshop';
import Editor from '@/pages/Editor';
import Presenter from '@/pages/Presenter';
import Join from '@/pages/Join';
import Participant from '@/pages/Participant';
import Summary from '@/pages/Summary';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/j/:code" element={<Join />} />
          <Route path="/p/:sessionId" element={<Participant />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/new"
            element={
              <ProtectedRoute>
                <NewWorkshop />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/w/:id/edit"
            element={
              <ProtectedRoute>
                <Editor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/w/:id/present"
            element={
              <ProtectedRoute>
                <Presenter />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/w/:id/summary"
            element={
              <ProtectedRoute>
                <Summary />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
      <Toaster richColors position="top-center" />
    </BrowserRouter>
  );
}
