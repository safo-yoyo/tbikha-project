
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ChefHat, Heart, CalendarDays, ShoppingBasket,
  Globe, House, CookingPot, CircleUserRound, LogOut
} from 'lucide-react'

import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase'

function Navbar({ lang, setLang, t }) {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })

    return () => unsubscribe()
  }, [])

  const links = [
    { to: '/', label: t.navHome, icon: House },
    { to: '/recettes', label: t.navRecipes, icon: ChefHat },
    { to: '/planning', label: t.navPlanner, icon: CalendarDays },
    { to: '/courses', label: t.navShopping, icon: ShoppingBasket },
    { to: '/favoris', label: lang === 'fr' ? 'Mes favoris' : 'المفضلة', icon: Heart },
  ]

  const handleLogout = async () => {
    await signOut(auth)
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#a182ad] bg-[#ece8ee]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">

        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7a498c] text-white">
            <CookingPot size={23} />
          </div>
          <span className="text-2xl font-extrabold text-[#7a498c]">
            Tbikha
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => {
            const Icon = link.icon

            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 text-sm font-semibold transition ${
                    isActive
                      ? 'text-[#7f5c8c]'
                      : 'text-[#9984a1] hover:text-[#80618b]'
                  }`
                }
              >
                <Icon size={18} />
                {link.label}
              </NavLink>
            )
          })}
        </div>

        <div dir="ltr" className="flex items-center gap-4">

          <button
            onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}
            className="flex items-center gap-2 rounded-full border border-[#9984a1] bg-white px-4 py-2 text-sm font-bold text-[#7f5c8c]"
          >
            <Globe size={17} />
            {lang === 'fr' ? 'Ar' : 'Fr'}
          </button>

          {user ? (
            <>
              <Link
                to="/profile"
                title="Mon profil"
                className="text-[#7a498c] hover:text-[#684078]"
              >
                <CircleUserRound size={50} />
              </Link>

            </>
          ) : (
            <NavLink
              to="/login"
              title="Login"
              className="text-[#9984a1] hover:text-[#7a498c]"
            >
              <CircleUserRound size={30} />
            </NavLink>
          )}

        </div>
      </nav>

      <div className="flex gap-5 overflow-x-auto px-5 pb-3 lg:hidden">
        {links.map((link) => {
          const Icon = link.icon

          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 text-sm font-semibold ${
                  isActive ? 'text-[#7f5c8c]' : 'text-[#9984a1]'
                }`
              }
            >
              <Icon size={18} />
              {link.label}
            </NavLink>
          )
        })}
      </div>
    </header>
  )
}

export default Navbar
