
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Clock3,
  Heart
} from 'lucide-react'

import { db } from '../firebase'
import {
  collection,
  onSnapshot
} from 'firebase/firestore'

const recipes = [
  {
    id: 1,
    name: 'Tajine de poulet aux olives',
    arabic: 'طاجين الدجاج بالزيتون',
    category: 'Tajine',
    time: '55 min',
    emoji: '🍗',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700',
  },
  {
    id: 2,
    name: 'Harira marocaine',
    arabic: 'الحريرة المغربية',
    category: 'Soupes',
    time: '45 min',
    emoji: '🍲',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700',
  },
  {
    id: 3,
    name: 'Couscous marocain',
    arabic: 'الكسكس المغربي',
    category: 'Plats principaux',
    time: '90 min',
    emoji: '🍛',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700',
  },
  {
    id: 4,
    name: 'Pastilla au poulet',
    arabic: 'بسطيلة بالدجاج',
    category: 'Plats principaux',
    time: '75 min',
    emoji: '🥧',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700',
  },
  {
    id: 5,
    name: 'Briouates au fromage',
    arabic: 'بريوات بالجبن',
    category: 'Entrées',
    time: '30 min',
    emoji: '🥟',
    image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=700',
  },
  {
    id: 6,
    name: 'Tajine de kefta',
    arabic: 'طاجين الكفتة',
    category: 'Plats principaux',
    time: '40 min',
    emoji: '🍲',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700',
  },
]

function Home({ t }) {
  const [likes, setLikes] = useState({})

 
  useEffect(() => {
    const unsubscribeLikes = recipes.map((recipe) => {
      const likesRef = collection(
        db,
        'recipes',
        String(recipe.id),
        'likes'
      )

      return onSnapshot(
        likesRef,
        (snapshot) => {
          setLikes(previous => ({
            ...previous,
            [recipe.id]: snapshot.size
          }))
        },
        (error) => {
          console.error('Erreur de récupération des Likes:', error)
        }
      )
    })

    return () => {
      unsubscribeLikes.forEach(unsubscribe => unsubscribe())
    }
  }, [])


  const popularRecipes = [...recipes]
    .sort((a, b) => {
      return (likes[b.id] || 0) - (likes[a.id] || 0)
    })
    .slice(0, 6)

  return (
    <main>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-5 py-8 md:py-12">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#292820] md:text-6xl">
            {t.heroTitle}
            <span className="block text-[#a182ad]">
              {t.heroHighlight}
            </span>
          </h1>
        </div>
      </section>

      {/* Catégories */}
      <section className="bg-white py-5">
        <div className="mx-auto max-w-7xl px-5">

          <h1 className="text-2xl font-extrabold text-[#292820]">
            Découvrir
          </h1>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">

            {[
              { label: 'Breakfast', emoji: '🥞' },
              { label: 'Brunch', emoji: '🥐' },
              { label: 'Lunch', emoji: '🍽️' },
              { label: 'Snack', emoji: '🥪' },
              { label: 'Dinner', emoji: '🍲' },
              { label: 'Dessert', emoji: '🍰' },
              { label: 'Salads', emoji: '🥗' },
              { label: 'Soups', emoji: '🍵' },
              { label: 'Bakery', emoji: '🥖' },
              { label: 'Fast Food', emoji: '🍔' },
              { label: 'Vegetarian', emoji: '🥦' },
              { label: 'Seafood', emoji: '🦐' },
              { label: 'Side Dishes', emoji: '🍟' },
              { label: 'Appetizers', emoji: '🥟' },
              { label: 'Drinks', emoji: '🥤' },
            ].map((category) => (
              <Link
                key={category.label}
                to={`/recettes?category=${encodeURIComponent(category.label)}`}
                className="flex flex-col items-center justify-center rounded-2xl border border-[#E8DCEC] bg-[#F5EAF5] p-4 transition hover:-translate-y-1 hover:border-[#B895C8] hover:shadow-md"
              >
                <span className="text-3xl">{category.emoji}</span>

                <p className="mt-2 text-sm font-bold text-[#8b7299] text-center">
                  {category.label}
                </p>
              </Link>
            ))}

          </div>
        </div>
      </section>

      {/* Recettes populaires */}
      <section className="mx-auto max-w-7xl px-5 py-16">

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-[#292820]">
              {t.popular}
            </h2>

            <p className="mt-2 text-[#77766E]">
              {t.popularDescription}
            </p>
          </div>

          <Link
            to="/recettes"
            className="flex items-center gap-2 font-bold text-[#8b7299] hover:text-[#663A76]"
          >
            {t.seeAll}
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {popularRecipes.map((recipe) => (
            <article
              key={recipe.id}
              className="group overflow-hidden rounded-3xl border border-[#E8DCEC] bg-white transition duration-300 hover:-translate-y-2 hover:border-[#B895C8] hover:shadow-xl"
            >
              <Link
                to={`/recette/${recipe.id}`}
                className="block"
              >
                <div className="relative h-56 overflow-hidden">

                  <img
                    src={recipe.image}
                    alt={recipe.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  {/* Likes - affichage seulement */}
                  <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-[#8b7299] shadow-md">
                    <Heart
                      size={19}
                      fill="currentColor"
                    />

                    <span className="text-sm font-bold">
                      {likes[recipe.id] || 0}
                    </span>
                  </div>

                </div>

                <div className="p-5">

                  <span className="rounded-full bg-[#F5EAF5] px-3 py-1 text-xs font-bold text-[#8b7299]">
                    {recipe.category}
                  </span>

                  <h3 className="mt-4 text-lg font-bold text-[#292820]">
                    {recipe.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#88867C]">
                    {recipe.arabic}
                  </p>

                  <div className="mt-5 flex items-center border-t border-[#E8DCEC] pt-4">

                    <span className="flex items-center gap-2 text-sm text-[#77766E]">
                      <Clock3 size={17} />
                      {recipe.time}
                    </span>

                  </div>
                </div>
              </Link>
            </article>
          ))}

        </div>
      </section>

    </main>
  )
}

export default Home
