import { translatedSlugs } from './public-paths.ts'

export const localeCodes = ['en', 'pt', 'fr', 'de'] as const
export type Locale = (typeof localeCodes)[number]

export const localeMeta: Record<Locale, { htmlLang: string; hrefLang: string; ogLocale: string; label: string; switchLabel: string }> = {
  en: { htmlLang: 'en-GB', hrefLang: 'en-GB', ogLocale: 'en_GB', label: 'English', switchLabel: 'English' },
  pt: { htmlLang: 'pt-PT', hrefLang: 'pt-PT', ogLocale: 'pt_PT', label: 'Português', switchLabel: 'Português' },
  fr: { htmlLang: 'fr', hrefLang: 'fr', ogLocale: 'fr_FR', label: 'Français', switchLabel: 'Français' },
  de: { htmlLang: 'de', hrefLang: 'de', ogLocale: 'de_DE', label: 'Deutsch', switchLabel: 'Deutsch' },
}

export function isLocale(value: string): value is Locale {
  return (localeCodes as readonly string[]).includes(value)
}

export function localeFromPath(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0]
  if (segment === 'pt' || segment === 'fr' || segment === 'de') return segment
  return 'en'
}

export function localePath(locale: Locale, englishPath: string) {
  const path = englishPath.startsWith('/') ? englishPath : `/${englishPath}`
  const slashed = path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`
  if (locale === 'en') return slashed
  return slashed === '/' ? `/${locale}/` : `/${locale}${slashed}`
}

export function englishPathFromLocalized(pathname: string) {
  const locale = localeFromPath(pathname)
  if (locale === 'en') return pathname.endsWith('/') || pathname === '/' ? pathname : `${pathname}/`
  const rest = pathname.replace(new RegExp(`^/${locale}`), '') || '/'
  return rest.endsWith('/') ? rest : `${rest}/`
}

export function alternatesFor(englishPath: string) {
  const path = englishPath === '/' ? '/' : englishPath.endsWith('/') ? englishPath : `${englishPath}/`
  return [
    { hrefLang: 'en-GB', path },
    { hrefLang: 'pt-PT', path: localePath('pt', path) },
    { hrefLang: 'fr', path: localePath('fr', path) },
    { hrefLang: 'de', path: localePath('de', path) },
    { hrefLang: 'x-default', path },
  ]
}

export function hasTranslation(englishPath: string) {
  const slug = englishPath.replace(/^\/|\/$/g, '')
  if (slug === '' || (translatedSlugs as readonly string[]).includes(slug)) return true
  return slug.startsWith('areas/')
}

export function formatMoney(amount: number, locale: Locale) {
  const tag = locale === 'en' ? 'en-IE' : locale === 'pt' ? 'pt-PT' : locale === 'fr' ? 'fr-FR' : 'de-DE'
  return new Intl.NumberFormat(tag, { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 }).format(amount)
}
