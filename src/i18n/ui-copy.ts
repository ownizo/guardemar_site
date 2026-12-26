import type { Locale } from '../lib/i18n.ts'

export type UiCopy = {
  heroAssess: string
  heroMessage: string
  ctaEyebrow: string
  ctaTitle: string
  ctaText: string
  ctaButton: string
  ctaWhatsapp: string
  faqEyebrow: string
  faqTitle: string
  faqText: string
  trustEyebrow: string
  trustTitle: string
  trustText: string
  trust: readonly { title: string; text: string }[]
  cookieKicker: string
  cookieBody: string
  cookiePolicy: string
  cookieAccept: string
  cookieReject: string
  cookieManage: string
}

const en: UiCopy = {
  heroAssess: 'Request a proposal',
  heroMessage: 'Message Guardemar',
  ctaEyebrow: 'Discuss your project',
  ctaTitle: 'Management, holiday letting or renovation: tell us about the villa.',
  ctaText: 'Tell us about the villa and what you need. We will arrange a practical first conversation.',
  ctaButton: 'Request a proposal',
  ctaWhatsapp: 'WhatsApp us',
  faqEyebrow: 'Frequently asked questions',
  faqTitle: "Questions owners ask us.",
  faqText: 'If the villa or the arrangements are unusual, talk to us. The service is built around the house.',
  trustEyebrow: "Working with us",
  trustTitle: "What you can expect from Guardemar.",
  trustText: "Managing, letting or renovating a villa takes the same things: a clear agreement, the right people and one person to talk to.",
  trust: [
    { title: "Everything in writing", text: "The scope, the fees and who is responsible for what are agreed in a written proposal before we start." },
    { title: "One contact", text: "You deal with Rita or Hugo, for the villa, the guests and the works. You do not have to chase each supplier." },
    { title: "Qualified professionals", text: "Building and technical work is done by qualified companies. We coordinate them, and they answer for their work." },
    { title: "Your decision, your privacy", text: "No extra work starts without your approval. Your details and access to the villa are shared only with people you authorise." },
  ],
  cookieKicker: 'Your privacy',
  cookieBody: 'Essential technologies make this website work. With your permission we may also measure how the site is used. You can accept, refuse, or choose.',
  cookiePolicy: 'Cookie policy',
  cookieAccept: 'Accept all',
  cookieReject: 'Reject optional',
  cookieManage: 'Manage preferences',
}

const pt: UiCopy = {
  heroAssess: 'Pedir proposta',
  heroMessage: 'Escrever à Guardemar',
  ctaEyebrow: 'Fale-nos do projeto',
  ctaTitle: 'Gestão, Alojamento Local ou obras: fale-nos da sua villa.',
  ctaText: 'Diga-nos o que a vivenda precisa. Marcamos uma primeira conversa prática.',
  ctaButton: 'Pedir proposta',
  ctaWhatsapp: 'WhatsApp',
  faqEyebrow: 'Perguntas frequentes',
  faqTitle: "O que os proprietários nos perguntam.",
  faqText: 'Se a vivenda ou os arranjos forem fora do habitual, fale connosco. O serviço constrói-se à volta da casa.',
  trustEyebrow: "Trabalhar connosco",
  trustTitle: "O que pode esperar da Guardemar.",
  trustText: "Gerir, arrendar a hóspedes ou remodelar uma vivenda exige o mesmo: um acordo claro, as pessoas certas e um único interlocutor.",
  trust: [
    { title: "Tudo por escrito", text: "O âmbito, os honorários e as responsabilidades ficam acordados numa proposta escrita antes de começarmos." },
    { title: "Um único interlocutor", text: "Fala com a Rita ou com o Hugo sobre a vivenda, os hóspedes e as obras. Não tem de contactar cada fornecedor." },
    { title: "Profissionais habilitados", text: "As obras e os trabalhos técnicos são feitos por empresas habilitadas. Nós coordenamos, e elas respondem pelo seu trabalho." },
    { title: "A decisão e os dados são seus", text: "Nenhum trabalho adicional começa sem a sua aprovação. Os seus dados e o acesso à vivenda só são partilhados com quem autorizar." },
  ],
  cookieKicker: 'A sua privacidade',
  cookieBody: 'Tecnologias essenciais fazem este sítio funcionar. Com a sua autorização, também podemos medir como é usado. Pode aceitar, recusar ou escolher.',
  cookiePolicy: 'Política de cookies',
  cookieAccept: 'Aceitar tudo',
  cookieReject: 'Recusar o opcional',
  cookieManage: 'Gerir preferências',
}

const fr: UiCopy = {
  heroAssess: 'Demander une proposition',
  heroMessage: 'Écrire à Guardemar',
  ctaEyebrow: 'Votre projet',
  ctaTitle: 'Gestion, location ou travaux : parlez-nous de votre villa.',
  ctaText: 'Dites-nous ce dont la villa a besoin. Nous organisons une première conversation concrète.',
  ctaButton: 'Demander une proposition',
  ctaWhatsapp: 'WhatsApp',
  faqEyebrow: 'Questions fréquentes',
  faqTitle: "Les questions des propriétaires.",
  faqText: 'Si la villa ou les arrangements sortent de l’ordinaire, parlez-nous. Le service se construit autour de la maison.',
  trustEyebrow: "Travailler avec nous",
  trustTitle: "Ce que vous pouvez attendre de Guardemar.",
  trustText: "Gérer, louer ou rénover une villa demande la même chose : un accord clair, les bonnes personnes et un seul interlocuteur.",
  trust: [
    { title: "Tout par écrit", text: "Le périmètre, les honoraires et les responsabilités sont convenus dans une proposition écrite avant de commencer." },
    { title: "Un seul interlocuteur", text: "Vous parlez à Rita ou à Hugo pour la villa, les voyageurs et les travaux. Vous n’avez pas à relancer chaque prestataire." },
    { title: "Des professionnels qualifiés", text: "Les travaux et les interventions techniques sont confiés à des entreprises qualifiées. Nous coordonnons, elles répondent de leur travail." },
    { title: "Votre décision, vos données", text: "Aucun travail supplémentaire ne commence sans votre accord. Vos informations et l’accès à la villa ne sont partagés qu’avec les personnes que vous autorisez." },
  ],
  cookieKicker: 'Votre vie privée',
  cookieBody: 'Des technologies essentielles font fonctionner ce site. Avec votre accord, nous pouvons aussi mesurer son usage. Vous pouvez accepter, refuser ou choisir.',
  cookiePolicy: 'Politique de cookies',
  cookieAccept: 'Tout accepter',
  cookieReject: 'Refuser l’optionnel',
  cookieManage: 'Gérer les préférences',
}

const de: UiCopy = {
  heroAssess: 'Angebot anfragen',
  heroMessage: 'Guardemar schreiben',
  ctaEyebrow: 'Ihr Projekt',
  ctaTitle: 'Verwaltung, Vermietung oder Renovierung: Erzählen Sie uns von Ihrer Villa.',
  ctaText: 'Sagen Sie uns, was die Villa braucht. Wir vereinbaren ein erstes praktisches Gespräch.',
  ctaButton: 'Angebot anfragen',
  ctaWhatsapp: 'WhatsApp',
  faqEyebrow: 'Häufige Fragen',
  faqTitle: "Fragen, die Eigentümer uns stellen.",
  faqText: 'Wenn die Villa oder die Absprachen ungewöhnlich sind, sprechen Sie mit uns. Der Dienst wird um das Haus herum gebaut.',
  trustEyebrow: "Zusammenarbeit",
  trustTitle: "Was Sie von Guardemar erwarten können.",
  trustText: "Eine Villa zu verwalten, zu vermieten oder zu renovieren verlangt dasselbe: eine klare Vereinbarung, die richtigen Leute und einen Ansprechpartner.",
  trust: [
    { title: "Alles schriftlich", text: "Umfang, Honorar und Zuständigkeiten werden in einem schriftlichen Angebot vereinbart, bevor wir beginnen." },
    { title: "Ein Ansprechpartner", text: "Sie sprechen mit Rita oder Hugo über die Villa, die Gäste und die Arbeiten. Sie müssen nicht jedem Dienstleister nachgehen." },
    { title: "Qualifizierte Fachbetriebe", text: "Bauarbeiten und technische Arbeiten übernehmen qualifizierte Betriebe. Wir koordinieren, sie stehen für ihre Arbeit ein." },
    { title: "Ihre Entscheidung, Ihre Daten", text: "Zusätzliche Arbeiten beginnen erst nach Ihrer Freigabe. Ihre Angaben und der Zugang zur Villa gehen nur an Personen, die Sie benennen." },
  ],
  cookieKicker: 'Ihre Privatsphäre',
  cookieBody: 'Notwendige Technik lässt diese Website laufen. Mit Ihrer Erlaubnis können wir außerdem messen, wie sie genutzt wird. Sie können annehmen, ablehnen oder auswählen.',
  cookiePolicy: 'Cookie-Hinweis',
  cookieAccept: 'Alle annehmen',
  cookieReject: 'Optionales ablehnen',
  cookieManage: 'Einstellungen',
}

const copies: Record<Locale, UiCopy> = { en, pt, fr, de }

export function uiCopy(locale: Locale) {
  return copies[locale]
}
