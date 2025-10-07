import path from 'path'
import i18next from 'i18next'
import * as i18nextMiddleware from 'i18next-http-middleware'
import backend from 'i18next-fs-backend'

i18next
  .use(backend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    fallbackLng: 'en',
    backend: {
      loadPath: path.join(process.cwd(), 'locales/{{lng}}/translation.json'),
    },
    detection: {
      order: ['querystring', 'header'], // Detect language from query or headers
      caches: false,
    },
    interpolation: { escapeValue: false },
  })

export default i18next
