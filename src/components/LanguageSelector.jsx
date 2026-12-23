import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

function LanguageSelector() {
  const { t, i18n } = useTranslation()
  const isSpanish = i18n.language.startsWith('es')

  useEffect(() => {
    document.documentElement.lang = isSpanish ? 'es' : 'en'
  }, [isSpanish])

  return (
    <button
      type="button"
      className="icon-button language"
      onClick={() => i18n.changeLanguage(isSpanish ? 'en' : 'es')}
      aria-label={t('nav.language')}
    >
      {isSpanish ? 'EN' : 'ES'}
    </button>
  )
}

export default LanguageSelector
