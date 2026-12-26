import type { Locale } from '@/lib/i18n'
import { de } from './de.ts'
import { en } from './en.ts'
import { fr } from './fr.ts'
import { pt } from './pt.ts'
import type { ArticleCopy, Catalogue } from './types.ts'

const catalogues: Record<Locale, Catalogue> = { en, pt, fr, de }

export function catalogue(locale: Locale): Catalogue {
  return catalogues[locale]
}

export const pagePaths = {
  property: '/property-management-algarve/',
  hosting: '/hosting/',
  renovations: '/renovations-interiors-algarve/',
  how: '/how-it-works/',
  areas: '/areas/',
  about: '/about/',
  hugo: '/about/hugo-goncalves/',
  contact: '/contact/',
  thanks: '/contact/thank-you/',
  agents: '/for-agents/',
} as const

export type PageKey = keyof typeof pagePaths

export function articleFor(locale: Locale, page: PageKey): ArticleCopy {
  return catalogue(locale).pages[page]
}

export function fillArea(template: string, name: string) {
  return template.replaceAll('{name}', name)
}
