
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { History, Clock3, Trash2 } from 'lucide-react'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  onSnapshot,
  updateDoc,
  arrayRemove
} from 'firebase/firestore'

import { auth, db } from '../firebase'
import { recipes } from '../data/recipes'

function Historique() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    let unsubscribeHistory = null

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)

      if (unsubscribeHistory) {
        unsubscribeHistory()
        unsubscribeHistory = null
      }

      if (!currentUser) {
        setHistory([])
        setLoading(false)
        return
      }

      setLoading(true)

      unsubscribeHistory = onSnapshot(
        doc(db, 'users', currentUser.uid),
        (snapshot) => {
          const data = snapshot.data()
          const savedHistory = data?.viewHistory || []

          setHistory(
            savedHistory
              .filter(item =>
                recipes.some(recipe => recipe.id === item.recipeId)
              )
              .sort((a, b) => b.viewedAt - a.viewedAt)
          )

          setLoading(false)
        },
        (error) => {
          console.error('Erreur historique :', error)
          setLoading(false)
        }
      )
    })

    return () => {
      unsubscribeAuth()
      if (unsubscribeHistory) unsubscribeHistory()
    }
  }, [])

  const deleteHistoryItem = async (item) => {
    if (!user) return

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        viewHistory: arrayRemove(item)
      })
    } catch (error) {
      console.error('Erreur suppression :', error)
    }
  }

  const clearHistory = async () => {
    if (!user) return

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        viewHistory: []
      })
    } catch (error) {
      console.error('Erreur suppression historique :', error)
    }
  }

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short'
    })
  }

  if (loading) {
    return (
      <div className="p-16 text-center text-[#77766E]">
        Chargement de l'historique...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="p-16 text-center">
        <p className="mb-4">
          Connectez-vous pour consulter votre historique.
        </p>
        <Link to="/login" className="font-bold text-[#7a498c]">
          Se connecter
        </Link>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#FAF8F3] px-5 py-12">
      <div className="mx-auto max-w-6xl">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-3 text-[#7a498c]">
              <History size={30} />
              <h1 className="text-3xl font-extrabold">
                Mon historique
              </h1>
            </div>

            <p className="text-[#88867C]">
              Retrouvez les dernières recettes que vous avez consultées.
            </p>
          </div>

          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="rounded-full border border-red-200 px-5 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-50"
            >
              Effacer l'historique
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <History
              size={48}
              className="mx-auto mb-4 text-[#c5b5ca]"
            />

            <h2 className="text-xl font-bold text-[#292820]">
              Votre historique est vide
            </h2>

            <p className="mt-2 text-[#88867C]">
              Les recettes que vous consultez apparaîtront ici.
            </p>

            <Link
              to="/recettes"
              className="mt-6 inline-block rounded-full bg-[#7a498c] px-6 py-3 font-semibold text-white"
            >
              Découvrir les recettes
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((item, index) => {
              const recipe = recipes.find(
                recipe => recipe.id === item.recipeId
              )

              if (!recipe) return null

              return (
                <div
                  key={`${item.recipeId}-${item.viewedAt}-${index}`}
                  className="overflow-hidden rounded-3xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <Link to={`/recette/${recipe.id}`}>
                    <img
                      src={recipe.image}
                      alt={recipe.name}
                      loading="lazy"
                      className="h-48 w-full object-cover"
                    />
                  </Link>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/recette/${recipe.id}`}>
                        <h2 className="text-lg font-bold text-[#292820] hover:text-[#7a498c]">
                          {recipe.name}
                        </h2>
                      </Link>

                      <button
                        onClick={() => deleteHistoryItem(item)}
                        title="Supprimer de l'historique"
                        className="shrink-0 rounded-full p-2 text-red-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <p className="mt-2 flex items-center gap-2 text-sm text-[#88867C]">
                      <Clock3 size={15} />
                      {recipe.time}
                    </p>

                    <p className="mt-3 text-xs text-[#9984a1]">
                      Consultée le {formatDate(item.viewedAt)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

      </div>
    </main>
  )
}

export default Historique
