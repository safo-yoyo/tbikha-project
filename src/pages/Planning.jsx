
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Trash2,
  ChefHat,
  Users,
  BookOpen
} from 'lucide-react'

import { Link } from 'react-router-dom'

import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { recipes, DEFAULT_SERVINGS } from '../data/recipes'

const days = [
  { key: 'lundi', label: 'Lundi' },
  { key: 'mardi', label: 'Mardi' },
  { key: 'mercredi', label: 'Mercredi' },
  { key: 'jeudi', label: 'Jeudi' },
  { key: 'vendredi', label: 'Vendredi' },
  { key: 'samedi', label: 'Samedi' },
  { key: 'dimanche', label: 'Dimanche' }
]

function getWeekStart(offset) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset * 7)
  return date
}

function formatDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-')
}

function normalizePlan(savedPlan) {
  const result = {}

  days.forEach(day => {
    result[day.key] = (savedPlan?.[day.key] || []).map((item, index) => {
      if (typeof item === 'number') {
        return {
          entryId: `old-${day.key}-${index}-${item}`,
          id: item,
          servings: DEFAULT_SERVINGS
        }
      }

      return {
        entryId: item.entryId || `${day.key}-${index}-${item.id}`,
        id: Number(item.id),
        servings: Number(item.servings) || DEFAULT_SERVINGS
      }
    })
  })

  return result
}

function Planning() {
  const [user, setUser] = useState(null)
  const [plan, setPlan] = useState({})
  const [availableRecipeIds, setAvailableRecipeIds] = useState([])
  const [weekOffset, setWeekOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const weekStart = getWeekStart(weekOffset)
  const weekKey = formatDate(weekStart)

  const availableRecipes = recipes.filter(recipe =>
    availableRecipeIds.includes(recipe.id)
  )

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser)
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) return

    let active = true

    async function loadData() {
      setLoading(true)

      try {
        const userRef = doc(db, 'users', user.uid)
        const snapshot = await getDoc(userRef)
        const data = snapshot.data() || {}

        const savedPlan = data.weeklyPlanning?.[weekKey] || {}
        const savedAvailableRecipes = data.availableRecipes || []

        if (active) {
          setPlan(normalizePlan(savedPlan))
          setAvailableRecipeIds(savedAvailableRecipes.map(Number))
        }
      } catch (error) {
        console.error('Erreur de chargement:', error)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [user, weekKey])

  async function savePlan(newPlan) {
    if (!user) return

    setSaving(true)

    try {
      const userRef = doc(db, 'users', user.uid)

      await setDoc(
        userRef,
        {
          weeklyPlanning: {
            [weekKey]: newPlan
          }
        },
        { merge: true }
      )
    } catch (error) {
      console.error('Erreur de sauvegarde:', error)
      alert('Impossible de sauvegarder le planning.')
    } finally {
      setSaving(false)
    }
  }

  function updatePlan(newPlan) {
    setPlan(newPlan)
    savePlan(newPlan)
  }

  function handleDrop(event, dayKey) {
    event.preventDefault()

    const recipeId = Number(
      event.dataTransfer.getData('recipeId')
    )

    if (!availableRecipeIds.includes(recipeId)) return

    const recipe = recipes.find(item => item.id === recipeId)

    if (!recipe) return

    const newEntry = {
      entryId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      id: recipe.id,
      servings: DEFAULT_SERVINGS
    }

    const newPlan = {
      ...plan,
      [dayKey]: [...(plan[dayKey] || []), newEntry]
    }

    updatePlan(newPlan)
  }

  function removeRecipe(dayKey, entryId) {
    const newPlan = {
      ...plan,
      [dayKey]: (plan[dayKey] || []).filter(
        entry => entry.entryId !== entryId
      )
    }

    updatePlan(newPlan)
  }

  function changeServings(dayKey, entryId, servings) {
    const newPlan = {
      ...plan,
      [dayKey]: (plan[dayKey] || []).map(entry =>
        entry.entryId === entryId
          ? { ...entry, servings: Number(servings) }
          : entry
      )
    }

    updatePlan(newPlan)
  }

  function formatDayDate(index) {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + index)

    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
    })
  }

  return (
    <main className="min-h-screen bg-[#FAF8F3]">
      <section className="mx-auto max-w-7xl px-5 py-10">

        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9EFE3] text-[#8b7299]">
            <CalendarDays size={25} />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-[#292820]">
              Mon planning
            </h1>
            <p className="mt-1 text-sm text-[#77766E]">
              Organise tes recettes pour toute la semaine
            </p>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EEEAE0] bg-white p-4">
          <div>
            <h2 className="font-extrabold text-[#292820]">
              Planificateur hebdomadaire
            </h2>
            <p className="mt-1 text-sm text-[#77766E]">
              Semaine du {weekStart.toLocaleDateString('fr-FR')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeekOffset(value => value - 1)}
              className="rounded-xl border border-[#EEEAE0] p-2 text-[#8b7299] hover:bg-[#E9EFE3]"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => setWeekOffset(0)}
              className="rounded-xl bg-[#8b7299] px-4 py-2 text-sm font-bold text-white"
            >
              Cette semaine
            </button>

            <button
              onClick={() => setWeekOffset(value => value + 1)}
              className="rounded-xl border border-[#EEEAE0] p-2 text-[#8b7299] hover:bg-[#E9EFE3]"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-[#77766E]">
            Chargement du planning...
          </p>
        ) : (
          <>
            <div className="mb-10">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#292820]">
                  <ChefHat className="text-[#8b7299]" />
                  Mes recettes
                </h2>

                <Link
                  to="/recettes"
                  className="flex items-center gap-2 rounded-xl bg-[#7a498c] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#663A76]"
                >
                  <BookOpen size={17} />
                  Choisir des recettes
                </Link>
              </div>

              <p className="mb-4 text-sm text-[#77766E]">
                Glisse une recette et dépose-la sur le jour souhaité.
              </p>

              {availableRecipes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D9D2C5] bg-white px-5 py-12 text-center">
                  <ChefHat
                    size={38}
                    className="mx-auto text-[#A182AD]"
                  />

                  <h3 className="mt-4 text-lg font-bold text-[#292820]">
                    Aucune recette sélectionnée
                  </h3>

                  <p className="mt-2 text-sm text-[#77766E]">
                    Choisis tes recettes préférées pour les retrouver ici.
                  </p>

                  <Link
                    to="/recettes"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#7a498c] px-6 py-3 font-bold text-white hover:bg-[#663A76]"
                  >
                    <BookOpen size={17} />
                    Découvrir les recettes
                  </Link>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {availableRecipes.map(recipe => (
                    <div
                      key={recipe.id}
                      draggable
                      onDragStart={event => {
                        event.dataTransfer.setData(
                          'recipeId',
                          String(recipe.id)
                        )
                      }}
                      className="flex cursor-grab items-center gap-3 rounded-2xl border border-[#EEEAE0] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md active:cursor-grabbing"
                    >
                      <span className="text-3xl">
                        {recipe.emoji}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-[#292820]">
                          {recipe.name}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-xs text-[#77766E]">
                          <Clock3 size={13} />
                          {recipe.time}
                        </p>
                      </div>

                      <span className="text-xl text-[#A182AD]">
                        ⠿
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#292820]">
                Ma semaine
              </h2>

              <span className="text-xs font-semibold text-[#6b5283]">
                {saving ? 'Sauvegarde...' : 'Planning sauvegardé'}
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {days.map((day, index) => (
                <div
                  key={day.key}
                  onDragOver={event => event.preventDefault()}
                  onDrop={event => handleDrop(event, day.key)}
                  className="min-h-48 rounded-2xl border-2 border-dashed border-[#DCCCE2] bg-white p-4 transition-all duration-300 hover:border-[#B895C8] hover:bg-[#F8F3F9]"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-[#8071a0]">
                        {day.label}
                      </h3>

                      <p className="text-xs text-[#6b5283]">
                        {formatDayDate(index)}
                      </p>
                    </div>

                    <CalendarDays
                      size={20}
                      className="text-[#A182AD]"
                    />
                  </div>

                  {(plan[day.key] || []).length === 0 ? (
                    <div className="flex min-h-20 items-center justify-center rounded-xl bg-[#FAF8F3] p-3 text-center text-sm text-[#99958A]">
                      Dépose une recette ici
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {plan[day.key].map(entry => {
                        const recipe = recipes.find(
                          item => item.id === entry.id
                        )

                        if (!recipe) return null

                        return (
                          <div
                            key={entry.entryId}
                            className="rounded-xl bg-[#E9EFE3] p-3"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xl">
                                {recipe.emoji}
                              </span>

                              <span className="min-w-0 flex-1 text-sm font-bold text-[#000000]">
                                {recipe.name}
                              </span>

                              <button
                                onClick={() =>
                                  removeRecipe(day.key, entry.entryId)
                                }
                                title="Supprimer"
                                className="rounded-lg p-2 text-[#B65C4B] transition hover:bg-white"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <label className="flex items-center gap-2 text-xs font-semibold text-[#6b5283]">
                                <Users size={15} />
                                Personnes
                              </label>

                              <select
                                value={entry.servings}
                                onChange={event =>
                                  changeServings(
                                    day.key,
                                    entry.entryId,
                                    event.target.value
                                  )
                                }
                                className="rounded-lg border border-[#6b5283] bg-white px-3 py-2 text-sm font-bold text-[#6b5283] outline-none"
                              >
                                {Array.from(
                                  { length: 12 },
                                  (_, i) => i + 1
                                ).map(number => (
                                  <option key={number} value={number}>
                                    {number}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

      </section>
    </main>
  )
}

export default Planning
