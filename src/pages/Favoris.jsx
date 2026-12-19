
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  onSnapshot,
  deleteDoc
} from 'firebase/firestore'
import {
  Heart,
  ArrowLeft,
  Clock3,
  LockKeyhole,
  Trash2
} from 'lucide-react'

import { auth, db } from '../firebase'
import { recipes } from '../data/recipes'
import { getUserRecipes } from '../services/recipeService'

function Favoris() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [privateRecipes, setPrivateRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState({})

  useEffect(() => {
    let unsubscribeLikes = []
    let active = true

    const unsubscribeAuth = onAuthStateChanged(auth, async currentUser => {
      unsubscribeLikes.forEach(unsubscribe => unsubscribe())
      unsubscribeLikes = []

      setUser(currentUser)
      setFavorites([])
      setPrivateRecipes([])

      if (!currentUser) {
        setLoading(false)
        return
      }

      setLoading(true)

      let pending = recipes.length + 1
      const received = new Set()

      const finishLoading = () => {
        pending -= 1
        if (pending === 0 && active) {
          setLoading(false)
        }
      }

      try {
        const userRecipes = await getUserRecipes()

        if (active) {
          setPrivateRecipes(
            userRecipes.filter(recipe => recipe.isPublic === false)
          )
        }
      } catch (error) {
        console.error('Erreur chargement recettes privées:', error)
      } finally {
        if (active) finishLoading()
      }


      unsubscribeLikes = recipes.map(recipe => {
        const likeRef = doc(
          db,
          'recipes',
          String(recipe.id),
          'likes',
          currentUser.uid
        )

        return onSnapshot(
          likeRef,
          snapshot => {
            if (!active) return

            setFavorites(previous => {
              if (snapshot.exists()) {
                return previous.includes(recipe.id)
                  ? previous
                  : [...previous, recipe.id]
              }

              return previous.filter(id => id !== recipe.id)
            })

            if (!received.has(recipe.id)) {
              received.add(recipe.id)
              finishLoading()
            }
          },
          error => {
            console.error('Erreur chargement favoris:', error)

            if (!received.has(recipe.id)) {
              received.add(recipe.id)
              finishLoading()
            }
          }
        )
      })
    })

    return () => {
      active = false
      unsubscribeAuth()
      unsubscribeLikes.forEach(unsubscribe => unsubscribe())
    }
  }, [])


  const handleUnlike = async recipe => {
    if (!user) return

    setBusy(previous => ({
      ...previous,
      [recipe.id]: true
    }))

    try {
      const likeRef = doc(
        db,
        'recipes',
        String(recipe.id),
        'likes',
        user.uid
      )

      await deleteDoc(likeRef)
    } catch (error) {
      console.error('Erreur suppression favori:', error)
      alert('Impossible de retirer cette recette des favoris.')
    } finally {
      setBusy(previous => ({
        ...previous,
        [recipe.id]: false
      }))
    }
  }


  const handleDeletePrivate = async recipe => {
    if (!user || busy[recipe.id]) return

    setBusy(previous => ({
      ...previous,
      [recipe.id]: true
    }))

    try {
      await deleteDoc(doc(db, 'userRecipes', String(recipe.id)))

  
      setPrivateRecipes(previous =>
        previous.filter(item => item.id !== recipe.id)
      )

     
     navigate('/favoris', { replace: true })

    } catch (error) {
      console.error('Erreur suppression recette privée:', error)
      alert('Impossible de supprimer cette recette.')

      setBusy(previous => ({
        ...previous,
        [recipe.id]: false
      }))
    }
  }

  const favoriteRecipes = recipes.filter(recipe =>
    favorites.includes(recipe.id)
  )

  return (
    <main className="min-h-screen bg-[#FAF8F3] px-5 py-12">
      <div className="mx-auto max-w-7xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-[#7a498c]"
        >
          <ArrowLeft size={18} />
          Accueil
        </Link>

        {/* LES DEUX SECTIONS CÔTE À CÔTE */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start">

          {/* MES FAVORIS */}
          <section className="min-w-0">
            <div className="mb-8">
              <div className="flex items-center gap-3">
                <Heart
                  size={32}
                  className="text-[#8b7299]"
                  fill="currentColor"
                />

                <h1 className="text-3xl font-extrabold text-[#292820]">
                  Mes favoris
                </h1>
              </div>

              <p className="mt-3 text-[#77766E]">
                Retrouvez toutes les recettes que vous avez aimées.
              </p>

              {!loading && (
                <p className="mt-3 font-semibold text-[#7a498c]">
                  {favoriteRecipes.length} recette(s) favorite(s)
                </p>
              )}
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <p className="font-semibold text-[#7a498c]">
                  Chargement de vos favoris...
                </p>
              </div>
            ) : favoriteRecipes.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {favoriteRecipes.map(recipe => (
                  <article
                    key={recipe.id}
                    className="group overflow-hidden rounded-3xl border border-[#E8DCEC] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#B895C8] hover:shadow-lg"
                  >
                    <div className="relative">
                      <Link to={`/recette/${recipe.id}`}>
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          loading="lazy"
                          className="h-48 w-full object-cover"
                        />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleUnlike(recipe)}
                        disabled={busy[recipe.id]}
                        aria-label="Retirer des favoris"
                        title="Retirer des favoris"
                        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#8b7299] shadow-md transition hover:bg-[#F5EAF5] disabled:opacity-50"
                      >
                        <Heart size={21} fill="currentColor" />
                      </button>
                    </div>

                    <div className="p-5">
                      <span className="rounded-full bg-[#F5EAF5] px-3 py-1 text-xs font-bold text-[#8b7299]">
                        {recipe.category}
                      </span>

                      <Link to={`/recette/${recipe.id}`}>
                        <h2 className="mt-4 text-lg font-bold text-[#292820] transition hover:text-[#7a498c]">
                          {recipe.name}
                        </h2>
                      </Link>

                      {recipe.arabic && (
                        <p className="mt-2 text-sm text-[#88867C]">
                          {recipe.arabic}
                        </p>
                      )}

                      <div className="mt-5 flex items-center gap-2 border-t border-[#E8DCEC] pt-4 text-sm text-[#77766E]">
                        <Clock3 size={17} />
                        {recipe.time}
                      </div>

                      <Link
                        to={`/recette/${recipe.id}`}
                        className="mt-5 block w-full rounded-xl bg-[#7a498c] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#663A76]"
                      >
                        Voir la recette
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E8DCEC] bg-white px-5 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EAF5]">
                  <Heart size={38} className="text-[#7a498c]" />
                </div>

                <h2 className="mt-6 text-xl font-extrabold text-[#292820]">
                  Aucun favori pour le moment
                </h2>

                <p className="mt-3 text-sm text-[#77766E]">
                  Les recettes que vous aimez apparaîtront ici.
                </p>

                <Link
                  to="/recettes"
                  className="mt-7 inline-flex rounded-xl bg-[#7a498c] px-6 py-3 font-bold text-white transition hover:bg-[#663A76]"
                >
                  Découvrir les recettes
                </Link>
              </div>
            )}
          </section>

          {/* MES RECETTES PRIVÉES */}
          <section className="min-w-0">
            <div className="mb-8">
              <div className="flex items-center gap-3">
                <LockKeyhole size={30} className="text-[#7a498c]" />

                <h2 className="text-3xl font-extrabold text-[#292820]">
                  Mes recettes privées
                </h2>
              </div>

              <p className="mt-3 text-[#77766E]">
                Retrouvez ici les recettes que vous avez ajoutées en mode privé.
                Elles sont visibles uniquement par vous.
              </p>

              {!loading && (
                <p className="mt-3 font-semibold text-[#7a498c]">
                  {privateRecipes.length} recette(s) privée(s)
                </p>
              )}
            </div>

            {loading ? (
              <div className="py-10 text-center text-[#7a498c]">
                Chargement de vos recettes privées...
              </div>
            ) : privateRecipes.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {privateRecipes.map(recipe => (
                  <article
                    key={recipe.id}
                    className="overflow-hidden rounded-3xl border border-[#E8DCEC] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#B895C8] hover:shadow-lg"
                  >
                    <div className="relative">
                      <Link to={`/recette/${recipe.id}`}>
                        {recipe.image ? (
                          <img
                            src={recipe.image}
                            alt={recipe.name}
                            loading="lazy"
                            className="h-48 w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-48 items-center justify-center bg-[#F5EAF5] text-7xl">
                            {recipe.emoji || '🍽️'}
                          </div>
                        )}
                      </Link>

                      <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#7a498c] shadow-md">
                        <LockKeyhole size={14} />
                        Privée
                      </span>
                    </div>

                    <div className="p-5">
                      <span className="rounded-full bg-[#F5EAF5] px-3 py-1 text-xs font-bold text-[#7a498c]">
                        {recipe.category}
                      </span>

                      <Link to={`/recette/${recipe.id}`}>
                        <h3 className="mt-4 text-lg font-bold text-[#292820] transition hover:text-[#7a498c]">
                          {recipe.name}
                        </h3>
                      </Link>

                      <div className="mt-5 flex items-center gap-2 border-t border-[#E8DCEC] pt-4 text-sm text-[#77766E]">
                        <Clock3 size={17} />
                        {recipe.time}
                      </div>

                      <div className="mt-5 flex gap-3">
                        <Link
                          to={`/recette/${recipe.id}`}
                          className="flex-1 rounded-xl bg-[#7a498c] px-3 py-3 text-center text-sm font-bold text-white transition hover:bg-[#663A76]"
                        >
                          Voir la recette
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDeletePrivate(recipe)}
                          disabled={busy[recipe.id]}
                          title="Supprimer la recette"
                          aria-label="Supprimer la recette"
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E8DCEC] bg-white px-5 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EAF5]">
                  <LockKeyhole size={36} className="text-[#7a498c]" />
                </div>

                <h3 className="mt-6 text-xl font-extrabold text-[#292820]">
                  Aucune recette privée
                </h3>

                <p className="mt-3 text-sm text-[#77766E]">
                  Les recettes que vous ajoutez en mode privé apparaîtront ici.
                </p>

                <Link
                  to="/ajouter-recette"
                  className="mt-7 inline-flex rounded-xl bg-[#7a498c] px-6 py-3 font-bold text-white transition hover:bg-[#663A76]"
                >
                  Ajouter une recette
                </Link>
              </div>
            )}
          </section>

        </div>
      </div>
    </main>
  )
}

export default Favoris
