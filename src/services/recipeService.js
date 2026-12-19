
import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where
} from 'firebase/firestore'

import { recipes } from '../data/recipes'
import { auth, db } from '../firebase'


export const getRecipes = async () => {
  const user = auth.currentUser
  const recipesRef = collection(db, 'userRecipes')


  const publicQuery = query(
    recipesRef,
    where('isPublic', '==', true)
  )

  const publicSnapshot = await getDocs(publicQuery)

  const publicRecipes = publicSnapshot.docs.map(document => ({
    ...document.data(),
    id: document.id
  }))


  let privateRecipes = []

  if (user) {
    const privateQuery = query(
      recipesRef,
      where('userId', '==', user.uid)
    )

    const privateSnapshot = await getDocs(privateQuery)

    privateRecipes = privateSnapshot.docs.map(document => ({
      ...document.data(),
      id: document.id
    }))
  }

  const userRecipes = [
    ...new Map(
      [...publicRecipes, ...privateRecipes].map(recipe => [
        recipe.id,
        recipe
      ])
    ).values()
  ]

  return [...recipes, ...userRecipes]
}


export const getRecipeById = async (id) => {

  const staticRecipe = recipes.find(
    recipe => String(recipe.id) === String(id)
  )

  if (staticRecipe) {
    return staticRecipe
  }


  const recipeRef = doc(db, 'userRecipes', String(id))
  const recipeSnapshot = await getDoc(recipeRef)

  if (!recipeSnapshot.exists()) {
    return null
  }

  return {
    ...recipeSnapshot.data(),
    id: recipeSnapshot.id
  }
}


export const getUserRecipes = async () => {
  const user = auth.currentUser

  if (!user) return []

  const recipesRef = collection(db, 'userRecipes')

  const userQuery = query(
    recipesRef,
    where('userId', '==', user.uid)
  )

  const snapshot = await getDocs(userQuery)

  return snapshot.docs.map(document => ({
    ...document.data(),
    id: document.id
  }))
}
