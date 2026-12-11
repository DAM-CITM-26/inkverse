
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import HomePage from './pages/HomePage'
import UniversePage from './pages/UniversePage'
import ProfilePage from './pages/ProfilePage'
import ComponentStatesPreview from './pages/ComponentStatesPreview'
import LibraryPage from "./pages/LibraryPage";
import MyUniversesPage from "./pages/MyUniversesPage"
import DiscoverPage from "./pages/DiscoverPage"
import WorkPage from './pages/WorkPage'
import NotificationsPage from './pages/NotificationsPage'

import ErrorState from './components/molecules/ErrorState'

import LibraryProvider from './context/LibraryProvider'

function App() {
  return (
    <BrowserRouter>
      <LibraryProvider>
        <Routes>

          <Route element={<MainLayout />}>

            {/* Pantallas principales */}
            <Route path="/" element={<HomePage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/universes" element={<MyUniversesPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/notifications" element={<NotificationsPage/>} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Pantallas de detalle */}
            <Route path="/universe/:slug" element={<UniversePage />} />
            <Route path="/work/:id" element={<WorkPage />} />

            {/* Ruta temporal para visualizar los componentes */}
            <Route
              path="/component-states"
              element={<ComponentStatesPreview />}
            />

            {/* Error 404 para cualquier ruta que no exista */}
            <Route
              path="*"
              element={
               <ErrorState
                  title="Page not found"
                  message="The page you're looking for doesn't exist or may have been moved."
                />
              }
            />

          </Route>
        </Routes>
      </LibraryProvider>
      
    </BrowserRouter>
  )
}

export default App
