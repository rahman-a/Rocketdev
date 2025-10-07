import en from '../../locales/en/translation.json'

// Flattens nested object keys to dot notation union
export type DotNestedKeys<T> = T extends object
  ? {
      [K in Extract<keyof T, string>]: T[K] extends object
        ? `${K}.${DotNestedKeys<T[K]>}`
        : K
    }[Extract<keyof T, string>]
  : string

/**
 * Generates a union of all translation key paths from the en locale
 * Example: 'auth.error.user_not_found' | 'services.success.request_submit' | ...
 */
export type I18nKey = DotNestedKeys<typeof en>
