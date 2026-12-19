
import { franc } from 'franc-min'

const languageMap = {
  fra: 'fr',
  ara: 'ar',
  eng: 'en',
  spa: 'es',
  por: 'pt',
  ita: 'it',
  deu: 'de',
  nld: 'nl',
  tur: 'tr',
  rus: 'ru',
  zho: 'zh-CN',
  jpn: 'ja'
}


const detectLanguage = text => {

  if (/[\u0600-\u06FF]/.test(text)) {
    return 'ar'
  }

  const detected = franc(text, { minLength: 3 })

  return languageMap[detected] || null
}


export const translateRecipeName = async (name, targetLang) => {
  const text = name.trim()

  if (!text) return ''

  const sourceLang = detectLanguage(text)

  if (!sourceLang) {
    throw new Error(
      'Impossible de détecter la langue. Essayez un nom plus long.'
    )
  }

  if (sourceLang === targetLang) {
    return text
  }

  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`
    )

    if (!response.ok) {
      throw new Error('Erreur du service de traduction.')
    }

    const data = await response.json()

    if (
      data.responseStatus !== 200 ||
      !data.responseData?.translatedText
    ) {
      throw new Error('La traduction est indisponible.')
    }

    return data.responseData.translatedText
  } catch (error) {
    console.error('Erreur traduction:', error)
    throw error
  }
}