
import { useEffect, useMemo, useState } from 'react'
import {
  ShoppingBasket,
  CheckCircle2,
  Circle,
  Download,
  Share2
} from 'lucide-react'

import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { recipes, DEFAULT_SERVINGS } from '../data/recipes'
import jsPDF from 'jspdf'

const days = [
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
  'dimanche'
]

function getCurrentWeekKey() {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7))

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-')
}

function formatQuantity(value) {
  return Number.isInteger(value)
    ? String(value)
    : String(Number(value.toFixed(2)))
}

function normalizeEntry(item, day, index) {
  if (typeof item === 'number') {
    return {
      id: item,
      servings: DEFAULT_SERVINGS,
      entryId: `legacy-${day}-${index}-${item}`
    }
  }

  return {
    id: Number(item.id),
    servings: Number(item.servings) || DEFAULT_SERVINGS,
    entryId: item.entryId || `legacy-${day}-${index}-${item.id}`
  }
}


function getContributions(plan) {
  const contributions = []

  days.forEach(day => {
    const entries = plan[day] || []

    entries.forEach((rawEntry, index) => {
      const entry = normalizeEntry(rawEntry, day, index)
      const recipe = recipes.find(item => item.id === entry.id)

      if (!recipe) return

      recipe.ingredients.forEach(ingredient => {
        const quantity =
          ingredient.quantity * entry.servings / DEFAULT_SERVINGS

        contributions.push({
          ...ingredient,
          quantity,
          checkKey: `${day}_${entry.entryId}_${ingredient.id}`
        })
      })
    })
  })

  return contributions
}

function Courses() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [plan, setPlan] = useState({})
  const [checked, setChecked] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const weekKey = getCurrentWeekKey()


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser)
      setAuthReady(true)
    })

    return () => unsubscribe()
  }, [])


  useEffect(() => {
    if (!authReady) return

    if (!user) {
      setLoading(false)
      return
    }

    let active = true

    async function loadData() {
      setLoading(true)

      try {
        const userRef = doc(db, 'users', user.uid)
        const snapshot = await getDoc(userRef)
        const data = snapshot.data() || {}

        const savedPlan = data.weeklyPlanning?.[weekKey] || {}
        const savedChecks = data.shoppingChecks?.[weekKey] || {}

        const normalizedPlan = {}

        days.forEach(day => {
          normalizedPlan[day] = (savedPlan[day] || []).map(
            (item, index) => normalizeEntry(item, day, index)
          )
        })

    
        const migratedChecks = { ...savedChecks }
        let needsMigration = false

        const contributions = getContributions(normalizedPlan)

        contributions.forEach(item => {
          if (migratedChecks[item.checkKey] === undefined) {
            if (typeof savedChecks[item.id] === 'boolean') {
              migratedChecks[item.checkKey] = savedChecks[item.id]
              needsMigration = true
            }
          }
        })

        if (active) {
          setPlan(normalizedPlan)
          setChecked(migratedChecks)
        }

        if (needsMigration) {
          await setDoc(
            userRef,
            {
              shoppingChecks: {
                [weekKey]: migratedChecks
              }
            },
            { merge: true }
          )
        }
      } catch (error) {
        console.error('Erreur de chargement des courses:', error)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [user, authReady, weekKey])

 
  const shoppingList = useMemo(() => {
    const contributions = getContributions(plan)
    const groups = {}

    contributions.forEach(item => {
      const isChecked = Boolean(checked[item.checkKey])

      const groupKey = `${item.id}_${isChecked ? 'checked' : 'unchecked'}`

      if (!groups[groupKey]) {
        groups[groupKey] = {
          id: item.id,
          name: item.name,
          unit: item.unit,
          quantity: 0,
          isChecked,
          checkKeys: []
        }
      }

      groups[groupKey].quantity += item.quantity
      groups[groupKey].checkKeys.push(item.checkKey)
    })

    return Object.values(groups).sort((a, b) =>
      a.name.localeCompare(b.name, 'fr')
    )
  }, [plan, checked])

 
  async function toggleIngredient(item) {
    if (!user) return

    const newValue = !item.isChecked
    const previousChecked = checked
    const newChecked = { ...checked }

    item.checkKeys.forEach(key => {
      newChecked[key] = newValue
    })

    setChecked(newChecked)
    setSaving(true)

    try {
      const userRef = doc(db, 'users', user.uid)

      await setDoc(
        userRef,
        {
          shoppingChecks: {
            [weekKey]: newChecked
          }
        },
        { merge: true }
      )
    } catch (error) {
      console.error('Erreur de sauvegarde:', error)
      setChecked(previousChecked)
      alert('Impossible de sauvegarder cette modification.')
    } finally {
      setSaving(false)
    }
  }

  const checkedCount = shoppingList.filter(
    item => item.isChecked
  ).length

  const progress = shoppingList.length
    ? Math.round(checkedCount / shoppingList.length * 100)
    : 0


  function exportPDF() {
    if (shoppingList.length === 0) return

    const pdf = new jsPDF()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const pageWidth = pdf.internal.pageSize.getWidth()

    pdf.setFontSize(20)
    pdf.setTextColor(122, 73, 140)
    pdf.text('Ma liste de courses', 20, 22)

    pdf.setFontSize(11)
    pdf.setTextColor(110, 100, 115)
    pdf.text('Liste des ingredients de la semaine', 20, 32)

    pdf.setDrawColor(232, 220, 236)
    pdf.line(20, 38, pageWidth - 20, 38)

    let y = 50

    shoppingList.forEach(item => {
      const status = item.isChecked ? '[X]' : '[ ]'

      const line = `${status} ${item.name} : ${formatQuantity(item.quantity)} ${item.unit}`

      pdf.setFontSize(11)

      const lines = pdf.splitTextToSize(line, pageWidth - 40)
      const lineHeight = 7
      const blockHeight = lines.length * lineHeight + 5

      if (y + blockHeight > pageHeight - 20) {
        pdf.addPage()
        y = 20
      }

      pdf.setTextColor(
        item.isChecked ? 150 : 45,
        item.isChecked ? 140 : 40,
        item.isChecked ? 150 : 50
      )

      pdf.text(lines, 20, y)
      y += blockHeight
    })

    pdf.save('ma-liste-de-courses.pdf')
  }


  function shareWhatsApp() {
    if (shoppingList.length === 0) return

    const message = [
      '*Ma liste de courses*',
      '',
      ...shoppingList.map(item =>
        `${item.isChecked ? '[X]' : '[ ]'} ${item.name} : ${formatQuantity(item.quantity)} ${item.unit}`
      ),
      '',
      `Progression : ${progress}%`
    ].join('\n')

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`

    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F5EAF5] px-5 py-16 text-center text-[#8b7299]">
        Chargement de la liste de courses...
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#F5EAF5] px-5 py-16 text-center">
        <ShoppingBasket
          size={42}
          className="mx-auto text-[#A182AD]"
        />

        <h2 className="mt-4 text-xl font-bold text-[#292820]">
          Connecte-toi pour voir ta liste de courses
        </h2>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F5EAF5] px-5 py-10">
      <section className="mx-auto max-w-4xl">

        {/* Titre */}
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8DCEC] text-[#7A498C]">
            <ShoppingBasket size={25} />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-[#292820]">
              Ma liste de courses
            </h1>

            <p className="mt-1 text-sm text-[#77766E]">
              Tous les ingrédients de ton planning de la semaine
            </p>
          </div>
        </div>

        {/* Export et partage */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

          <button
            type="button"
            onClick={exportPDF}
            disabled={shoppingList.length === 0}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#7A498C] px-5 py-4 font-bold text-white transition hover:bg-[#663A76] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={20} />
            Exporter en PDF
          </button>

          <button
            type="button"
            onClick={shareWhatsApp}
            disabled={shoppingList.length === 0}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[#E8DCEC] bg-white px-5 py-4 font-bold text-[#7A498C] transition hover:bg-[#F0E5F2] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Share2 size={20} />
            Partager WhatsApp
          </button>

        </div>

        {/* Progression */}
        <div className="mb-6 rounded-2xl border border-[#E8DCEC] bg-white p-5">

          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="font-bold text-[#292820]">
              Ma progression
            </span>

            <span className="text-sm font-bold text-[#7A498C]">
              {checkedCount} / {shoppingList.length}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#E8DCEC]">
            <div
              className="h-full rounded-full bg-[#A182AD] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-[#77766E]">
            {progress}% des quantités cochées
          </p>
        </div>

        {saving && (
          <p className="mb-3 text-right text-xs text-[#8b7299]">
            Sauvegarde...
          </p>
        )}

        {/* Liste vide */}
        {shoppingList.length === 0 ? (
          <div className="rounded-3xl border border-[#E8DCEC] bg-white px-6 py-16 text-center">

            <ShoppingBasket
              size={42}
              className="mx-auto text-[#A182AD]"
            />

            <h2 className="mt-4 text-xl font-bold text-[#292820]">
              Ta liste est vide
            </h2>

            <p className="mt-2 text-sm text-[#77766E]">
              Ajoute des recettes dans ton Planning pour voir leurs ingrédients ici.
            </p>
          </div>
        ) : (

          /* Liste des ingrédients */
          <div className="overflow-hidden rounded-3xl border border-[#E8DCEC] bg-white">

            <div className="border-b border-[#E8DCEC] p-5">
              <h2 className="font-extrabold text-[#292820]">
                Ingrédients à acheter
              </h2>

              <p className="mt-1 text-sm text-[#77766E]">
                Les quantités non cochées sont regroupées. Les quantités déjà cochées restent séparées.
              </p>
            </div>

            <div className="divide-y divide-[#E8DCEC]">
              {shoppingList.map((item, index) => (
                <button
                  key={`${item.id}-${item.isChecked}-${index}`}
                  type="button"
                  onClick={() => toggleIngredient(item)}
                  className={`flex w-full items-center gap-4 p-5 text-left transition hover:bg-[#F5EAF5] ${
                    item.isChecked ? 'bg-[#F0EAF3]' : 'bg-white'
                  }`}
                >
                  {item.isChecked ? (
                    <CheckCircle2
                      size={23}
                      className="shrink-0 text-[#A182AD]"
                    />
                  ) : (
                    <Circle
                      size={23}
                      className="shrink-0 text-[#B9A9C1]"
                    />
                  )}

                  <span
                    className={`flex-1 font-semibold ${
                      item.isChecked
                        ? 'text-[#99958A] line-through'
                        : 'text-[#292820]'
                    }`}
                  >
                    {item.name}
                  </span>

                  <span
                    className={`text-sm font-extrabold ${
                      item.isChecked
                        ? 'text-[#99958A]'
                        : 'text-[#7A498C]'
                    }`}
                  >
                    {formatQuantity(item.quantity)} {item.unit}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message de réussite */}
        {shoppingList.length > 0 &&
          checkedCount === shoppingList.length && (
            <div className="mt-5 rounded-2xl border border-[#E8DCEC] bg-[#F0EAF3] p-4 text-center font-bold text-[#7A498C]">
              Bravo ! Toutes les quantités sont cochées.
            </div>
          )}

      </section>
    </main>
  )
}

export default Courses
