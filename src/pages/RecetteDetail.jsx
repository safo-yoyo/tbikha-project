
import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock3,
  Trash2
} from 'lucide-react'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  setDoc,
  arrayUnion,
  deleteDoc
} from 'firebase/firestore'

import { auth, db } from '../firebase'
import { DEFAULT_SERVINGS } from '../data/recipes'
import { getRecipeById } from '../services/recipeService'

function RecetteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState(null)
  const [deleting, setDeleting] = useState(false)


  useEffect(() => {
    let cancelled = false

    const loadRecipe = async () => {
      try {
        setLoading(true)

        const result = await getRecipeById(id)

        if (!cancelled) {
          setRecipe(result)
        }
      } catch (error) {
        console.error('Erreur chargement recette:', error)

        if (!cancelled) {
          setRecipe(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadRecipe()

    return () => {
      cancelled = true
    }
  }, [id])


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async user => {
      setCurrentUser(user)

      if (!user || !recipe) return

      try {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            viewHistory: arrayUnion({
              recipeId: recipe.id,
              viewedAt: Date.now()
            })
          },
          { merge: true }
        )
      } catch (error) {
        console.error('Erreur historique:', error)
      }
    })

    return () => unsubscribe()
  }, [recipe?.id])


  const isOwner =
    !!currentUser &&
    !!recipe?.userId &&
    recipe.userId === currentUser.uid


  const handleDelete = async () => {
    if (!isOwner || deleting) return

    try {
      setDeleting(true)

      await deleteDoc(
        doc(db, 'userRecipes', String(recipe.id))
      )

   
      navigate(-1)
    } catch (error) {
      console.error('Erreur suppression recette:', error)
      alert('Impossible de supprimer cette recette.')
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="p-16 text-center text-[#7a498c]">
        Chargement de la recette...
      </div>
    )
  }

  if (!recipe) {
    return (
      <div className="p-16 text-center">
        Recette introuvable
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#FAF8F3] px-5 py-12">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/recettes"
            className="inline-flex items-center gap-2 font-semibold text-[#7a498c] transition hover:text-[#663A76]"
          >
            <ArrowLeft size={18} />
            Retour aux recettes
          </Link>

          {isOwner && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={18} />
              {deleting ? 'Suppression...' : 'Supprimer la recette'}
            </button>
          )}
        </div>

        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.name}
            loading="lazy"
            className="h-80 w-full rounded-3xl object-cover"
          />
        ) : (
          <div className="flex h-64 items-center justify-center rounded-3xl bg-[#F5EAF5] text-8xl">
            {recipe.emoji || '🍽️'}
          </div>
        )}

        <h1 className="mt-8 text-3xl font-extrabold text-[#292820]">
          {recipe.name}
        </h1>

        {recipe.arabic && (
          <p className="mt-2 text-[#88867C]">
            {recipe.arabic}
          </p>
        )}

        <p className="mt-4 flex items-center gap-2 text-[#77766E]">
          <Clock3 size={18} />
          {recipe.time}
        </p>

        <section className="mt-10 rounded-3xl border border-[#E8DCEC] bg-white p-6">
          <h2 className="text-2xl font-bold text-[#292820]">
            Ingrédients
          </h2>

          <p className="mt-2 text-sm text-[#77766E]">
            Quantités pour {DEFAULT_SERVINGS} personnes
          </p>

          <ul className="mt-5 space-y-3">
            {recipe.ingredients?.map((item, index) => (
              <li
                key={item.id || index}
                className="flex items-center justify-between gap-4 border-b border-[#E8DCEC] pb-3 text-[#77766E]"
              >
                <span>{item.name}</span>
                <strong className="text-[#8b7299]">
                  {item.quantity} {item.unit}
                </strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-3xl border border-[#E8DCEC] bg-white p-6">
          <h2 className="text-2xl font-bold text-[#292820]">
            Préparation
          </h2>

          <p className="mt-4 whitespace-pre-line leading-8 text-[#77766E]">
            {recipe.instructions}
          </p>
        </section>

      </div>
    </main>
  )
}

export default RecetteDetail
