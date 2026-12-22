import type { Locale } from '../lib/i18n.ts'

// Values sent to Guardemar by email; labels are translated below.
export const enquiryServices = ['Private villa management', 'Alojamento Local management', 'Renovations & Interiors', 'Not sure yet'] as const
export type EnquiryService = (typeof enquiryServices)[number]

export const enquiryCopy: Record<Locale, { service: string; options: readonly [string, string, string, string]; message: string; placeholder: string; submit: string; policy: string }> = {
  en: { service: 'What do you need?', options: ['Villa management', 'Alojamento Local management', 'Renovations and interiors', 'Not sure yet'], message: 'How can we help?', placeholder: 'For example: we live abroad and need someone to look after the villa and coordinate the pool and garden.', submit: 'Send enquiry', policy: 'Read the Privacy Policy' },
  pt: { service: 'De que precisa?', options: ['Gestão da vivenda', 'Gestão de Alojamento Local', 'Remodelações e interiores', 'Ainda não sei'], message: 'Como podemos ajudar?', placeholder: 'Por exemplo: vivemos no estrangeiro e precisamos de quem cuide da vivenda e coordene a piscina e o jardim.', submit: 'Enviar pedido', policy: 'Ler a Política de Privacidade' },
  fr: { service: 'De quoi avez-vous besoin ?', options: ['Gestion de la villa', 'Gestion en Alojamento Local', 'Rénovation et intérieur', 'Je ne sais pas encore'], message: 'Comment pouvons-nous vous aider ?', placeholder: 'Par exemple : nous vivons à l’étranger et cherchons quelqu’un pour suivre la villa et coordonner la piscine et le jardin.', submit: 'Envoyer la demande', policy: 'Lire la politique de confidentialité' },
  de: { service: 'Was brauchen Sie?', options: ['Verwaltung der Villa', 'Verwaltung als Alojamento Local', 'Renovierung und Interieur', 'Noch offen'], message: 'Wie können wir helfen?', placeholder: 'Zum Beispiel: Wir leben im Ausland und brauchen jemanden, der sich um die Villa kümmert und Pool und Garten koordiniert.', submit: 'Anfrage senden', policy: 'Datenschutzerklärung lesen' },
}
