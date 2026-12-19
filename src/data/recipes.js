
export const DEFAULT_SERVINGS = 4

export const recipes = [
  {
    id: 1,
    name: 'Tajine de poulet aux olives',
    arabic: 'طاجين الدجاج بالزيتون',
    category: 'Dinner',
    time: '55 min',
    origin: 'Marocaine',
    emoji: '🍗',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000',
    ingredients: [
      { id: 'chicken', name: 'Poulet', quantity: 1000, unit: 'g' },
      { id: 'olives', name: 'Olives', quantity: 150, unit: 'g' },
      { id: 'onions', name: 'Oignons', quantity: 2, unit: 'pièces' },
      { id: 'preserved-lemon', name: 'Citron confit', quantity: 1, unit: 'pièce' },
      { id: 'spices', name: 'Épices', quantity: 10, unit: 'g' }
    ],
    instructions: 'Préparez les ingrédients, faites cuire le poulet avec les épices et les oignons, puis ajoutez les olives et le citron confit.'
  },
  {
    id: 2,
    name: 'Harira marocaine',
    arabic: 'الحريرة المغربية',
    category: 'Soups',
    origin: 'Marocaine',
    time: '45 min',
    emoji: '🍲',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000',
    ingredients: [
      { id: 'tomatoes', name: 'Tomates', quantity: 500, unit: 'g' },
      { id: 'lentils', name: 'Lentilles', quantity: 100, unit: 'g' },
      { id: 'chickpeas', name: 'Pois chiches', quantity: 100, unit: 'g' },
      { id: 'celery', name: 'Céleri', quantity: 100, unit: 'g' },
      { id: 'coriander', name: 'Coriandre', quantity: 20, unit: 'g' },
      { id: 'onions', name: 'Oignons', quantity: 1, unit: 'pièce' },
      { id: 'spices', name: 'Épices', quantity: 10, unit: 'g' }
    ],
    instructions: 'Préparez les légumes et les légumineuses, ajoutez les épices et laissez cuire jusqu’à obtenir une soupe onctueuse.'
  },
  {
    id: 3,
    name: 'Couscous marocain',
    arabic: 'الكسكس المغربي',
    category: 'Lunch',
    origin: 'Marocaine',
    time: '90 min',
    emoji: '🍛',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1000',
    ingredients: [
      { id: 'couscous', name: 'Couscous', quantity: 400, unit: 'g' },
      { id: 'vegetables', name: 'Légumes', quantity: 800, unit: 'g' },
      { id: 'chickpeas', name: 'Pois chiches', quantity: 150, unit: 'g' },
      { id: 'meat', name: 'Viande', quantity: 600, unit: 'g' },
      { id: 'onions', name: 'Oignons', quantity: 2, unit: 'pièces' },
      { id: 'spices', name: 'Épices', quantity: 15, unit: 'g' }
    ],
    instructions: 'Préparez le bouillon avec les légumes et la viande, puis servez avec la semoule cuite à la vapeur.'
  },
  {
    id: 4,
    name: 'Pastilla au poulet',
    arabic: 'بسطيلة بالدجاج',
    category: 'Dinner',
    origin: 'Marocaine',
    time: '75 min',
    emoji: '🥧',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=1000',
    ingredients: [
      { id: 'chicken', name: 'Poulet', quantity: 600, unit: 'g' },
      { id: 'pastilla-sheets', name: 'Feuilles de pastilla', quantity: 8, unit: 'pièces' },
      { id: 'onions', name: 'Oignons', quantity: 2, unit: 'pièces' },
      { id: 'eggs', name: 'Œufs', quantity: 4, unit: 'pièces' },
      { id: 'almonds', name: 'Amandes', quantity: 100, unit: 'g' }
    ],
    instructions: 'Préparez la farce au poulet, garnissez les feuilles de pastilla et faites cuire au four jusqu’à obtenir une belle couleur dorée.'
  },
  {
    id: 5,
    name: 'Briouates au fromage',
    arabic: 'بريوات بالجبن',
    category: 'Appetizers',
    origin: 'Marocaine',
    time: '30 min',
    emoji: '🥟',
    image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=1000',
    ingredients: [
      { id: 'brick-sheets', name: 'Feuilles de brick', quantity: 8, unit: 'pièces' },
      { id: 'cheese', name: 'Fromage', quantity: 200, unit: 'g' },
      { id: 'parsley', name: 'Persil', quantity: 15, unit: 'g' }
    ],
    instructions: 'Mélangez le fromage et le persil, garnissez les feuilles, pliez les briouates et faites-les cuire jusqu’à ce qu’elles soient dorées.'
  },
  {
    id: 6,
    name: 'Tajine de kefta',
    arabic: 'طاجين الكفتة',
    category: 'Dinner',
    origin: 'Marocaine',
    time: '40 min',
    emoji: '🍲',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000',
    ingredients: [
      { id: 'kefta', name: 'Kefta', quantity: 500, unit: 'g' },
      { id: 'tomatoes', name: 'Tomates', quantity: 400, unit: 'g' },
      { id: 'onions', name: 'Oignons', quantity: 1, unit: 'pièce' },
      { id: 'eggs', name: 'Œufs', quantity: 2, unit: 'pièces' },
      { id: 'spices', name: 'Épices', quantity: 10, unit: 'g' }
    ],
    instructions: 'Préparez la sauce tomate, ajoutez les boulettes de kefta et laissez cuire. Ajoutez les œufs en fin de cuisson.'
  }
]
