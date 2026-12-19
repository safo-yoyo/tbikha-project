import { useEffect, useState } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import {
  Clock3,
  ArrowLeft,
  Heart,
  Plus,
  Check,
  Search,
  X,
  History
} from 'lucide-react'
import useDebounce from '../hooks/useDebounce'
import { auth, db } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { useQuery } from '@tanstack/react-query'
import { getRecipes } from '../services/recipeService'
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore'

function Recettes() {
  const {
    data: recipes = [],
    isLoading,
    isError
  } = useQuery({
    queryKey: ['recipes'],
    queryFn: getRecipes,
    select: data => data.filter(recipe => recipe.isPublic !== false)
  })

  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category')
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [likes, setLikes] = useState({})
  const [busy, setBusy] = useState({})
  const [selectedRecipes, setSelectedRecipes] = useState([])

  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearch = useDebounce(searchTerm.trim().toLowerCase(), 300)
  const [categoryFilter, setCategoryFilter] = useState(
    selectedCategory || 'all'
  )
  const [originFilter, setOriginFilter] = useState('all')
  const [timeFilter, setTimeFilter] = useState('all')

  useEffect(() => {
    setCategoryFilter(selectedCategory || 'all')
  }, [selectedCategory])

  const handleCategoryChange = value => {
    setCategoryFilter(value)

    setSearchParams(previousParams => {
      const newParams = new URLSearchParams(previousParams)

      if (value === 'all') {
        newParams.delete('category')
      } else {
        newParams.set('category', value)
      }

      return newParams
    })
  }

  const categories = [...new Set(recipes.map(recipe => recipe.category))]
  const origins = [...new Set(recipes.map(recipe => recipe.origin).filter(Boolean))]

  useEffect(() => {
    let unsubscribeLikes = []
    let unsubscribeUserDoc = null

    const unsubscribeAuth = onAuthStateChanged(auth, currentUser => {
      unsubscribeLikes.forEach(unsubscribe => unsubscribe())
      unsubscribeLikes = []

      if (unsubscribeUserDoc) {
        unsubscribeUserDoc()
        unsubscribeUserDoc = null
      }

      setUser(currentUser)
      setLikes({})
      setSelectedRecipes([])

      if (!currentUser) return

      const userRef = doc(db, 'users', currentUser.uid)

      unsubscribeUserDoc = onSnapshot(userRef, snapshot => {
        const savedRecipes = snapshot.data()?.availableRecipes || []
        setSelectedRecipes(savedRecipes.map(Number))
      })

      unsubscribeLikes = recipes.map(recipe => {
        const likesRef = collection(
          db,
          'recipes',
          String(recipe.id),
          'likes'
        )

        return onSnapshot(likesRef, snapshot => {
          setLikes(previous => ({
            ...previous,
            [recipe.id]: {
              count: snapshot.size,
              liked: snapshot.docs.some(
                item => item.id === currentUser.uid
              )
            }
          }))
        })
      })
    })

    return () => {
      unsubscribeAuth()
      unsubscribeLikes.forEach(unsubscribe => unsubscribe())

      if (unsubscribeUserDoc) {
        unsubscribeUserDoc()
      }
    }
  }, [])

  const handleLike = async recipe => {
    if (!user) {
      navigate('/login')
      return
    }

    setBusy(previous => ({
      ...previous,
      [`like-${recipe.id}`]: true
    }))

    const likeRef = doc(
      db,
      'recipes',
      String(recipe.id),
      'likes',
      user.uid
    )

    try {
      if (likes[recipe.id]?.liked) {
        await deleteDoc(likeRef)
      } else {
        await setDoc(likeRef, {
          userId: user.uid,
          createdAt: serverTimestamp()
        })
      }
    } catch (error) {
      console.error('Erreur Like:', error)
    } finally {
      setBusy(previous => ({
        ...previous,
        [`like-${recipe.id}`]: false
      }))
    }
  }

  const toggleRecipe = async recipe => {
    if (!user) {
      navigate('/login')
      return
    }

    setBusy(previous => ({
      ...previous,
      [`recipe-${recipe.id}`]: true
    }))

    const alreadySelected = selectedRecipes.includes(recipe.id)

    const newSelection = alreadySelected
      ? selectedRecipes.filter(id => id !== recipe.id)
      : [...selectedRecipes, recipe.id]

    setSelectedRecipes(newSelection)

    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          availableRecipes: newSelection
        },
        { merge: true }
      )
    } catch (error) {
      console.error('Erreur de sélection:', error)
      setSelectedRecipes(selectedRecipes)
      alert('Impossible de sauvegarder cette sélection.')
    } finally {
      setBusy(previous => ({
        ...previous,
        [`recipe-${recipe.id}`]: false
      }))
    }
  }

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch =
      !debouncedSearch ||
      recipe.name.toLowerCase().includes(debouncedSearch) ||
      (recipe.arabic || '').includes(debouncedSearch)

    const matchesCategory =
      categoryFilter === 'all' ||
      recipe.category === categoryFilter

    const matchesOrigin =
      originFilter === 'all' ||
      recipe.origin === originFilter

    const minutes = parseInt(recipe.time, 10)

    const matchesTime =
      timeFilter === 'all' ||
      (timeFilter === 'under30' && minutes < 30) ||
      (timeFilter === '30to60' && minutes >= 30 && minutes <= 60) ||
      (timeFilter === 'over60' && minutes > 60)

    return (
      matchesSearch &&
      matchesCategory &&
      matchesOrigin &&
      matchesTime
    )
  })

  const resetFilters = () => {
    setSearchTerm('')
    setCategoryFilter('all')
    setOriginFilter('all')
    setTimeFilter('all')

    setSearchParams(previousParams => {
      const newParams = new URLSearchParams(previousParams)
      newParams.delete('category')
      return newParams
    })
  }

  const hasFilters =
    searchTerm !== '' ||
    categoryFilter !== 'all' ||
    originFilter !== 'all' ||
    timeFilter !== 'all'

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FAF8F3]">
        <p className="text-lg font-bold text-[#7a498c]">
          Chargement des recettes...
        </p>
      </main>
    )
  }

  if (isError) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FAF8F3]">
        <p className="text-lg font-bold text-red-600">
          Impossible de charger les recettes.
        </p>
      </main>
    )
  }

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

        <h1 className="text-4xl font-extrabold text-[#292820]">
          {categoryFilter !== 'all'
            ? categoryFilter
            : 'Toutes les recettes'}
        </h1>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#77766E]">
            Découvrez et recherchez vos recettes préférées.
          </p>

          <Link
            to="/ajouter-recette"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7a498c] px-5 py-3 font-bold text-white transition hover:bg-[#663A76]"
          >
            <Plus size={19} />
            Ajouter ma recette
          </Link>
        </div>

        <div className="mt-8 rounded-3xl border border-[#E8DCEC] bg-white p-5 shadow-sm">

          <h2 className="mb-5 text-lg font-bold text-[#8b7299]">
            Rechercher une recette
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9984a1]"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Rechercher une recette..."
                className="w-full rounded-xl border border-[#E8DCEC] bg-[#FAF8F3] py-3 pl-12 pr-12 outline-none transition focus:border-[#7a498c]"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9984a1] hover:text-[#7a498c]"
                  aria-label="Effacer la recherche"
                >
                  <X size={19} />
                </button>
              )}
            </div>

            <Link
              to="/historique"
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#7a498c] bg-[#F5EAF5] px-5 py-3 font-bold text-[#7a498c] transition hover:bg-[#7a498c] hover:text-white"
            >
              <History size={19} />
              Historique
            </Link>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-bold text-[#8b7299]">
                Catégorie
              </label>

              <select
                value={categoryFilter}
                onChange={e => handleCategoryChange(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCEC] bg-white px-4 py-3 outline-none focus:border-[#7a498c]"
              >
                <option value="all">Toutes les catégories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#8b7299]">
                Origine
              </label>

              <select
                value={originFilter}
                onChange={e => setOriginFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCEC] bg-white px-4 py-3 outline-none focus:border-[#7a498c]"
              >
                <option value="all">Toutes les origines</option>
                {origins.map(origin => (
                  <option key={origin} value={origin}>
                    {origin}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#8b7299]">
                Temps de préparation
              </label>

              <select
                value={timeFilter}
                onChange={e => setTimeFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCEC] bg-white px-4 py-3 outline-none focus:border-[#7a498c]"
              >
                <option value="all">Tous les temps</option>
                <option value="under30">Moins de 30 min</option>
                <option value="30to60">30 à 60 min</option>
                <option value="over60">Plus de 60 min</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8DCEC] pt-4">
            <p className="text-sm text-[#77766E]">
              {filteredRecipes.length} recette(s) trouvée(s)
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-bold text-[#7a498c] hover:underline"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[#E8DCEC] bg-white p-4">
          <p className="font-bold text-[#8b7299]">
            Mes recettes sélectionnées : {selectedRecipes.length}
          </p>

          <p className="mt-1 text-sm text-[#77766E]">
            Choisis les recettes que tu souhaites retrouver dans ton Planning.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.length > 0 ? (
            filteredRecipes.map(recipe => {
              const isSelected = selectedRecipes.includes(recipe.id)

              return (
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
                        className="h-56 w-full object-cover"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleLike(recipe)}
                      disabled={busy[`like-${recipe.id}`]}
                      aria-label="Ajouter aux favoris"
                      className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-[#8b7299] shadow-md hover:bg-[#F5EAF5] disabled:opacity-50"
                    >
                      <Heart
                        size={19}
                        fill={likes[recipe.id]?.liked ? 'currentColor' : 'none'}
                      />

                      <span className="text-sm font-bold">
                        {likes[recipe.id]?.count || 0}
                      </span>
                    </button>
                  </div>

                  <div className="p-5">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#F5EAF5] px-3 py-1 text-xs font-bold text-[#8b7299]">
                        {recipe.category}
                      </span>

                      <span className="rounded-full bg-[#F5EAF5] px-3 py-1 text-xs font-bold text-[#7a498c]">
                        {recipe.origin}
                      </span>
                    </div>

                    <Link to={`/recette/${recipe.id}`}>
                      <h2 className="mt-4 text-xl font-bold text-[#292820] hover:text-[#7a498c]">
                        {recipe.name}
                      </h2>
                    </Link>

                    <p className="mt-2 text-sm text-[#88867C]">
                      {recipe.arabic}
                    </p>

                    <div className="mt-5 flex items-center gap-2 border-t border-[#E8DCEC] pt-4 text-sm text-[#77766E]">
                      <Clock3 size={17} />
                      {recipe.time}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleRecipe(recipe)}
                      disabled={busy[`recipe-${recipe.id}`]}
                      className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition disabled:opacity-50 ${
                        isSelected
                          ? 'bg-[#F5EAF5] text-[#8b7299] hover:bg-[#E8DCEC] hover:text-[#7a498c]'
                          : 'bg-[#7a498c] text-white hover:bg-[#663A76]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check size={18} />
                          Déjà ajoutée
                        </>
                      ) : (
                        <>
                          <Plus size={18} />
                          Ajouter à mes recettes
                        </>
                      )}
                    </button>

                    {isSelected && (
                      <p className="mt-2 text-center text-xs text-[#77766E]">
                        Clique à nouveau pour retirer cette recette.
                      </p>
                    )}
                  </div>
                </article>
              )
            })
          ) : (
            <div className="col-span-full rounded-3xl bg-white px-5 py-16 text-center">
              <p className="text-5xl">🍽️</p>

              <h2 className="mt-4 text-xl font-bold text-[#7a498c]">
                Aucune recette trouvée
              </h2>

              <p className="mt-2 text-[#77766E]">
                Essayez de modifier votre recherche ou vos filtres.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-[#7a498c] px-6 py-3 font-bold text-white"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default Recettes