import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save, Camera, ImagePlus, X } from 'lucide-react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'


const CLOUDINARY_CLOUD_NAME = 'aj01epr1'
const CLOUDINARY_UPLOAD_PRESET = 'tbikha_recipes'

const categoryEmojis = {
  Breakfast: '🥞',
  Brunch: '🥐',
  Lunch: '🍲',
  Snack: '🍿',
  Dinner: '🍽️',
  Dessert: '🍰',
  Salads: '🥗',
  Soups: '🥣',
  Bakery: '🥖',
  'Fast Food': '🍔',
  Vegetarian: '🥦',
  Seafood: '🦐',
  'Side Dishes': '🍟',
  Appetizers: '🧆',
  Drinks: '🥤'
}

const units = [
  { value: 'g', label: 'Gramme (g)' },
  { value: 'kg', label: 'Kilogramme (kg)' },
  { value: 'mg', label: 'Milligramme (mg)' },
  { value: 'ml', label: 'Millilitre (ml)' },
  { value: 'cl', label: 'Centilitre (cl)' },
  { value: 'L', label: 'Litre (L)' },
  { value: 'c.à.c', label: 'Cuillère à café' },
  { value: 'c.à.s', label: 'Cuillère à soupe' },
  { value: 'tasse', label: 'Tasse / Cup' },
  { value: 'pièce', label: 'Pièce' },
  { value: 'pincée', label: 'Pincée' },
  { value: 'gousse', label: 'Gousse' },
  { value: 'branche', label: 'Branche' },
  { value: 'feuille', label: 'Feuille' },
  { value: 'verre', label: 'Verre' },
  { value: 'sachet', label: 'Sachet' },
  { value: 'boîte', label: 'Boîte' },
  { value: 'au goût', label: 'Au goût' }
]

const texts = {
  fr: {
    back: 'Retour aux recettes',
    title: 'Ajouter ma recette',
    description: 'Partagez ou gardez vos recettes de famille.',
    name: 'Nom de la recette',
    namePlaceholder: 'Ex: Khringo',
    category: 'Catégorie',
    origin: 'Origine',
    originPlaceholder: 'Ex: Marocaine',
    time: 'Temps (minutes)',
    ingredients: 'Ingrédients',
    add: 'Ajouter',
    ingredient: 'Ingrédient',
    quantity: 'Qté',
    unit: 'Unité',
    preparation: 'Préparation',
    preparationPlaceholder: 'Décrivez les étapes de préparation...',
    photo: 'Photo de la recette',
    choosePhoto: 'Choisir une photo',
    takePhoto: 'Prendre une photo',
    changePhoto: 'Changer la photo',
    removePhoto: 'Supprimer la photo',
    photoError: 'Choisissez une image de 5 Mo maximum.',
    visibility: 'Visibilité de la recette',
    public: 'Public',
    publicDescription: 'Tous les utilisateurs peuvent voir cette recette.',
    private: 'Privée',
    privateDescription: 'Seul vous pouvez voir cette recette.',
    save: 'Enregistrer ma recette',
    saving: 'Enregistrement...',
    uploading: 'Envoi de la photo...',
    login: 'Connectez-vous pour ajouter une recette.',
    ingredientError: 'Ajoutez au moins un ingrédient complet.',
    error: "Impossible d'ajouter la recette. Vérifiez votre connexion."
  },
  ar: {
    back: 'العودة إلى الوصفات',
    title: 'إضافة وصفتي',
    description: 'شارك وصفات عائلتك أو احتفظ بها خاصة.',
    name: 'اسم الوصفة',
    namePlaceholder: 'مثال: Khringo',
    category: 'الفئة',
    origin: 'الأصل',
    originPlaceholder: 'مثال: مغربية',
    time: 'الوقت (بالدقائق)',
    ingredients: 'المكونات',
    add: 'إضافة',
    ingredient: 'المكون',
    quantity: 'الكمية',
    unit: 'الوحدة',
    preparation: 'طريقة التحضير',
    preparationPlaceholder: 'اكتب خطوات التحضير...',
    photo: 'صورة الوصفة',
    choosePhoto: 'اختيار صورة',
    takePhoto: 'التقاط صورة',
    changePhoto: 'تغيير الصورة',
    removePhoto: 'حذف الصورة',
    photoError: 'اختر صورة لا يتجاوز حجمها 5 ميغابايت.',
    visibility: 'خصوصية الوصفة',
    public: 'عامة',
    publicDescription: 'يمكن لجميع المستخدمين رؤية هذه الوصفة.',
    private: 'خاصة',
    privateDescription: 'أنت فقط تستطيع رؤية هذه الوصفة.',
    save: 'حفظ الوصفة',
    saving: 'جارٍ الحفظ...',
    uploading: 'جارٍ رفع الصورة...',
    login: 'سجل الدخول لإضافة وصفة.',
    ingredientError: 'أضف مكوناً واحداً على الأقل.',
    error: 'تعذرت إضافة الوصفة. تحقق من الاتصال.'
  }
}

function AjouterRecette({ lang = 'fr' }) {
  const navigate = useNavigate()
  const t = texts[lang] || texts.fr

  const [name, setName] = useState('')
  const [category, setCategory] = useState('Dinner')
  const [origin, setOrigin] = useState('')
  const [time, setTime] = useState('')
  const [instructions, setInstructions] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [ingredients, setIngredients] = useState([
    { id: crypto.randomUUID(), name: '', quantity: '', unit: 'g' }
  ])
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const updateIngredient = (id, field, value) => {
    setIngredients(previous =>
      previous.map(item => item.id === id ? { ...item, [field]: value } : item)
    )
  }

  const addIngredient = () => {
    setIngredients(previous => [
      ...previous,
      { id: crypto.randomUUID(), name: '', quantity: '', unit: 'g' }
    ])
  }

  const removeIngredient = id => {
    setIngredients(previous => previous.filter(item => item.id !== id))
  }

  const handleImageChange = event => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      alert(t.photoError)
      event.target.value = ''
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    event.target.value = ''
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview('')
  }


  const uploadImageToCloudinary = async file => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
    formData.append('folder', 'tbikha_recipes')

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    )
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error?.message || 'Erreur lors du téléchargement de la photo.')
    }

    return data.secure_url
  }

  const handleSubmit = async event => {
    event.preventDefault()
    const user = auth.currentUser

    if (!user) {
      alert(t.login)
      navigate('/login')
      return
    }

    const cleanIngredients = ingredients
      .filter(item => item.name.trim() && item.quantity !== '')
      .map(item => ({
        name: item.name.trim(),
        quantity: Number(item.quantity),
        unit: item.unit
      }))

    if (cleanIngredients.length === 0) {
      alert(t.ingredientError)
      return
    }

    setLoading(true)

    try {
      let imageUrl = ''

      if (imageFile) {
        setUploading(true)
        imageUrl = await uploadImageToCloudinary(imageFile)
        setUploading(false)
      }

  
      const docRef = await addDoc(collection(db, 'userRecipes'), {
        userId: user.uid,
        name: name.trim(),
        originalName: name.trim(),
        category,
        origin: origin.trim(),
        time: `${time} min`,
        emoji: categoryEmojis[category] || '🍽️',
        image: imageUrl,
        ingredients: cleanIngredients,
        instructions: instructions.trim(),
        isPublic,
        createdAt: serverTimestamp()
      })

      navigate(isPublic ? `/recette/${docRef.id}` : '/favoris')
    } catch (error) {
      console.error('Erreur ajout recette:', error)
      alert(error.message || t.error)
    } finally {
      setLoading(false)
      setUploading(false)
    }
  }

  const inputClass = 'w-full rounded-xl border border-[#EEEAE0] px-4 py-3 outline-none focus:border-[#7a498c]'

  return (
    <main dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF8F3] px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <Link to="/recettes" className="mb-8 inline-flex items-center gap-2 font-semibold text-[#7a498c]">
          <ArrowLeft size={18} />
          {t.back}
        </Link>

        <h1 className="text-3xl font-extrabold text-[#292820]">{t.title}</h1>
        <p className="mt-2 text-[#77766E]">{t.description}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-7 rounded-3xl border border-[#a18aad] bg-white p-6 shadow-sm">
          {/* Nom de la recette */}
          <div>
            <label className="mb-2 block font-bold text-[#7c5c8e]">{t.name} *</label>
            <input required value={name} onChange={e => setName(e.target.value)} placeholder={t.namePlaceholder} className={inputClass} />
          </div>

          {/* Photo */}
          <div>
            <label className="mb-3 block font-bold text-[#7c5c8e]">{t.photo}</label>

            {imagePreview && (
              <div className="relative mb-4 overflow-hidden rounded-2xl border border-[#EEEAE0]">
                <img src={imagePreview} alt="Aperçu de la recette" className="h-64 w-full object-cover" />
                <button type="button" onClick={removeImage} className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-bold text-red-500 shadow">
                  <X size={16} />
                  {t.removePhoto}
                </button>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label htmlFor="recipe-gallery" className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#EEEAE0] bg-[#FAF8F3] px-4 py-4 font-semibold text-[#8b7299] transition hover:bg-[#e8e5ea]">
                <ImagePlus size={20} />
                {imagePreview ? t.changePhoto : t.choosePhoto}
              </label>
              <input id="recipe-gallery" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />

              <label htmlFor="recipe-camera" className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#EEEAE0] bg-[#FAF8F3] px-4 py-4 font-semibold text-[#8b7299] transition hover:bg-[#e8e5ea]">
                <Camera size={20} />
                {t.takePhoto}
              </label>
              <input id="recipe-camera" type="file" accept="image/*" capture="environment" onChange={handleImageChange} className="hidden" />
            </div>
          </div>

          {/* Catégorie, origine et temps */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-bold text-[#7c5c8e]">{t.category} *</label>
              
<select
  value={category}
  onChange={e => setCategory(e.target.value)}
  className={`${inputClass} bg-white`}
>
  {Object.entries(categoryEmojis).map(([value, emoji]) => (
    <option key={value} value={value}>
      {emoji} {value}
    </option>
  ))}
</select>

            </div>

            <div>
              <label className="mb-2 block font-bold text-[#7c5c8e]">{t.origin} *</label>
              <input required value={origin} onChange={e => setOrigin(e.target.value)} placeholder={t.originPlaceholder} className={inputClass} />
            </div>

            <div>
              <label className="mb-2 block font-bold text-[#7c5c8e]">{t.time} *</label>
              <input required type="number" min="1" value={time} onChange={e => setTime(e.target.value)} placeholder="45" className={inputClass} />
            </div>
          </div>

          {/* Ingrédients */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-bold text-[#7c5c8e]">{t.ingredients} *</h2>
              <button type="button" onClick={addIngredient} className="flex items-center gap-2 rounded-lg bg-[#E9EFE3] px-3 py-2 text-sm font-bold text-[#7c5c8e]">
                <Plus size={17} />
                {t.add}
              </button>
            </div>

            <div className="space-y-3">
              {ingredients.map((item, index) => (
                <div key={item.id} className="grid grid-cols-12 gap-2">
                  <input required value={item.name} onChange={e => updateIngredient(item.id, 'name', e.target.value)} placeholder={`${t.ingredient} ${index + 1}`} className="col-span-5 min-w-0 rounded-lg border border-[#EEEAE0] px-3 py-3" />
                  <input required type="number" min="0" step="any" value={item.quantity} onChange={e => updateIngredient(item.id, 'quantity', e.target.value)} placeholder={t.quantity} className="col-span-3 min-w-0 rounded-lg border border-[#EEEAE0] px-3 py-3" />
                  <select value={item.unit} onChange={e => updateIngredient(item.id, 'unit', e.target.value)} className="col-span-2 min-w-0 rounded-lg border border-[#EEEAE0] bg-white px-1 py-3 text-sm" aria-label={t.unit}>
                    {units.map(unit => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
                  </select>
                  <button type="button" disabled={ingredients.length === 1} onClick={() => removeIngredient(item.id)} className="col-span-2 flex items-center justify-center rounded-lg bg-red-50 text-red-500 disabled:opacity-30" aria-label="Supprimer l'ingrédient">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Préparation */}
          <div>
            <label className="mb-2 block font-bold text-[#7c5c8e]">{t.preparation} *</label>
            <textarea required rows="6" value={instructions} onChange={e => setInstructions(e.target.value)} placeholder={t.preparationPlaceholder} className={inputClass} />
          </div>

          {/* Visibilité */}
          <div className="rounded-2xl border border-[#EEEAE0] bg-[#FAF8F3] p-5">
            <h2 className="font-bold text-[#7c5c8e]">{t.visibility}</h2>

            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <input type="radio" name="visibility" checked={isPublic} onChange={() => setIsPublic(true)} className="mt-1" />
              <span>
                <strong className="block text-[#292820]">{t.public}</strong>
                <span className="text-sm text-[#77766E]">{t.publicDescription}</span>
              </span>
            </label>

            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <input type="radio" name="visibility" checked={!isPublic} onChange={() => setIsPublic(false)} className="mt-1" />
              <span>
                <strong className="block text-[#292820]">{t.private}</strong>
                <span className="text-sm text-[#77766E]">{t.privateDescription}</span>
              </span>
            </label>
          </div>

          {/* Enregistrer */}
          <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7a498c] px-5 py-4 font-bold text-white transition hover:bg-[#663A76] disabled:opacity-50">
            <Save size={19} />
            {uploading ? t.uploading : loading ? t.saving : t.save}
          </button>
        </form>
      </div>
    </main>
  )
}

export default AjouterRecette
