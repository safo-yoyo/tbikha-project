
import { useEffect, useState, lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './ProtectedRoute'
import { translations } from './data/translations'


const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Profile = lazy(() => import('./pages/Profile'))
const Recettes = lazy(() => import('./pages/Recettes'))
const RecetteDetail = lazy(() => import('./pages/RecetteDetail'))
const Planning = lazy(() => import('./pages/Planning'))
const Courses = lazy(() => import('./pages/Courses'))
const Favoris = lazy(() => import('./pages/Favoris'))
const Historique = lazy(() => import('./pages/Historique'))
const AjouterRecette = lazy(() => import('./pages/AjouterRecette'))

function AppContent() {
  const [lang, setLang] = useState('fr')

  const t = translations[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  return (
    <div className="min-h-screen">
      <Navbar
        lang={lang}
        setLang={setLang}
        t={t}
      />

      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF8F3]">
            <p className="text-lg font-bold text-[#7a498c]">
              Chargement de la page...
            </p>
          </div>
        }
      >
        <Routes>
          <Route
            path="/planning"
            element={
              <ProtectedRoute>
                <Planning />
              </ProtectedRoute>
            }
          />

          <Route
            path="/courses"
            element={
              <ProtectedRoute>
                <Courses />
              </ProtectedRoute>
            }
          />

          <Route
            path="/favoris"
            element={
              <ProtectedRoute>
                <Favoris />
              </ProtectedRoute>
            }
          />

          <Route
            path="/historique"
            element={
              <ProtectedRoute>
                <Historique />
              </ProtectedRoute>
            }
          />

          <Route
            path="/recette/:id"
            element={<RecetteDetail />}
          />

          <Route
            path="/recettes"
            element={<Recettes />}
          />

          <Route
            path="/ajouter-recette"
            element={
              <ProtectedRoute>
                <AjouterRecette lang={lang} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home t={t} />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <div className="mx-auto max-w-7xl px-5 py-24 text-center">
                <h1 className="text-3xl font-extrabold text-[#526B45]">
                  {lang === 'fr'
                    ? 'Cette page arrive bientôt !'
                    : 'هذه الصفحة قريباً!'}
                </h1>

                <p className="mt-3 text-[#77766E]">
                  {lang === 'fr'
                    ? 'Nous travaillons sur cette fonctionnalité.'
                    : 'نعمل على تطوير هذه الميزة.'}
                </p>
              </div>
            }
          />
        </Routes>
      </Suspense>

      <Footer t={t} />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
