import { useTranslation } from 'react-i18next'

export function useCv() {
  const { i18n } = useTranslation()
  return `${import.meta.env.BASE_URL}${i18n.language.startsWith('es') ? 'cv_es.pdf' : 'cv_en.pdf'}`
}
