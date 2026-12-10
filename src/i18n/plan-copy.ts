import { plans } from '../config/site.ts'
import { formatMoney, type Locale } from '../lib/i18n.ts'

export type PlanTierCopy = {
  name: string
  visits: string
  visitsPerYear: string
  description: string
  highlights: readonly string[]
  items: readonly string[]
}

export const priceLabels: Record<Locale, { perMonthInclVat: string; plusVat: string }> = {
  en: { perMonthInclVat: '/month incl. VAT', plusVat: '+ VAT at 23%' },
  pt: { perMonthInclVat: '/mês com IVA', plusVat: '+ IVA a 23%' },
  fr: { perMonthInclVat: '/mois TTC', plusVat: '+ TVA à 23 %' },
  de: { perMonthInclVat: '/Monat inkl. MwSt.', plusVat: '+ 23 % MwSt.' },
}

const translated: Record<Exclude<Locale, 'en'>, readonly [PlanTierCopy, PlanTierCopy, PlanTierCopy]> = {
  pt: [
    {
      name: 'Visita mensal',
      visits: '1 visita por mês',
      visitsPerYear: '12 visitas por ano',
      description: 'Uma presença mensal para uma vivenda cujo jardim, piscina e casa pedem um olhar regular.',
      highlights: ['Uma visita de coordenação por mês', 'Relatório fotográfico datado depois da visita', 'Empresas de jardim, piscina e limpeza coordenadas', 'Reparações só depois de aprovar o orçamento'],
      items: ['Visita marcada e relatório fotográfico', 'Acesso ao jardineiro, à empresa da piscina e à limpeza', 'Uma nota escrita de tudo o que precisa de decisão', 'Coordenação de reparações depois da sua aprovação'],
    },
    {
      name: 'Duas visitas por mês',
      visits: '2 visitas por mês',
      visitsPerYear: '24 visitas por ano',
      description: 'Uma coordenação mais próxima para uma vivenda com piscina, jardim e mais gente a entrar e a sair.',
      highlights: ['Duas visitas de coordenação por mês', 'Tudo o que está na visita mensal', 'Acompanhamento depois das visitas de piscina, jardim ou limpeza', 'Uma verificação antes da chegada, quando viaja'],
      items: ['Duas visitas marcadas e relatórios fotográficos', 'Acompanhamento depois da visita dos técnicos', 'Verificação de água, energia, piscina e jardim antes da chegada', 'Coordenação de reparações depois da sua aprovação'],
    },
    {
      name: 'Visita semanal',
      visits: '1 visita por semana',
      visitsPerYear: '52 visitas por ano',
      description: 'Uma presença semanal para uma vivenda maior, com mais sistemas, pessoal e técnicos para manter alinhados.',
      highlights: ['Uma visita de coordenação todas as semanas', 'Tudo o que está nas duas visitas por mês', 'Prioridade depois de tempestades, quando o acesso é seguro', 'Uma nota mensal curta sobre o estado da casa'],
      items: ['Visita semanal e relatório fotográfico', 'Coordenação do pessoal da casa e dos técnicos', 'Verificação visual prioritária depois de tempestade', 'Nota mensal escrita sobre o estado'],
    },
  ],
  fr: [
    {
      name: 'Visite mensuelle',
      visits: '1 visite par mois',
      visitsPerYear: '12 visites par an',
      description: 'Une présence mensuelle pour une villa dont le jardin, la piscine et la maison demandent un regard régulier.',
      highlights: ['Une visite de coordination par mois', 'Un rapport photo daté après la visite', 'Entreprises de jardin, de piscine et de ménage coordonnées', 'Réparations seulement après validation du devis'],
      items: ['Visite prévue et rapport photo', 'Accès pour le jardinier, le pisciniste et le ménage', 'Une note écrite de ce qui demande une décision', 'Coordination des réparations après votre accord'],
    },
    {
      name: 'Deux visites par mois',
      visits: '2 visites par mois',
      visitsPerYear: '24 visites par an',
      description: 'Un suivi plus proche pour une villa avec piscine, jardin et davantage de passages.',
      highlights: ['Deux visites de coordination par mois', 'Tout ce qui est dans la visite mensuelle', 'Suivi après les passages piscine, jardin ou ménage', 'Un contrôle avant l’arrivée, lorsque vous voyagez'],
      items: ['Deux visites prévues et rapports photo', 'Suivi après le passage des artisans', 'Contrôle de l’eau, de l’électricité, de la piscine et du jardin avant l’arrivée', 'Coordination des réparations après votre accord'],
    },
    {
      name: 'Visite hebdomadaire',
      visits: '1 visite par semaine',
      visitsPerYear: '52 visites par an',
      description: 'Une présence chaque semaine pour une villa plus grande, avec davantage de systèmes, de personnel et d’artisans à tenir ensemble.',
      highlights: ['Une visite de coordination chaque semaine', 'Tout ce qui est dans les deux visites par mois', 'Priorité après les tempêtes, lorsque l’accès est sûr', 'Une courte note mensuelle sur l’état de la maison'],
      items: ['Visite hebdomadaire et rapport photo', 'Coordination du personnel de maison et des artisans', 'Contrôle visuel prioritaire après une tempête', 'Note mensuelle écrite sur l’état'],
    },
  ],
  de: [
    {
      name: 'Monatlicher Besuch',
      visits: '1 Besuch im Monat',
      visitsPerYear: '12 Besuche im Jahr',
      description: 'Eine monatliche Präsenz für eine Villa, deren Garten, Pool und Haus einen regelmäßigen Blick brauchen.',
      highlights: ['Ein Koordinationsbesuch im Monat', 'Ein datierter Fotobericht nach dem Besuch', 'Garten-, Pool- und Reinigungsfirmen abgestimmt', 'Reparaturen erst nach Freigabe des Angebots'],
      items: ['Geplanter Besuch und Fotobericht', 'Zugang für Gärtner, Poolfirma und Reinigung', 'Eine schriftliche Notiz zu allem, was eine Entscheidung braucht', 'Reparaturkoordination nach Ihrer Freigabe'],
    },
    {
      name: 'Zwei Besuche im Monat',
      visits: '2 Besuche im Monat',
      visitsPerYear: '24 Besuche im Jahr',
      description: 'Eine engere Abstimmung für eine Villa mit Pool, Garten und mehr Kommen und Gehen.',
      highlights: ['Zwei Koordinationsbesuche im Monat', 'Alles aus dem monatlichen Besuch', 'Nachschau nach Pool-, Garten- oder Reinigungsbesuchen', 'Eine Prüfung vor der Anreise, wenn Sie reisen'],
      items: ['Zwei geplante Besuche und Fotoberichte', 'Nachschau nach dem Handwerkerbesuch', 'Prüfung von Wasser, Strom, Pool und Garten vor der Anreise', 'Reparaturkoordination nach Ihrer Freigabe'],
    },
    {
      name: 'Wöchentlicher Besuch',
      visits: '1 Besuch pro Woche',
      visitsPerYear: '52 Besuche im Jahr',
      description: 'Eine wöchentliche Präsenz für eine größere Villa mit mehr Anlagen, Personal und Handwerkern, die zusammengehalten werden müssen.',
      highlights: ['Ein Koordinationsbesuch jede Woche', 'Alles aus den zwei Besuchen im Monat', 'Vorrang nach Stürmen, sobald der Zugang sicher ist', 'Eine kurze monatliche Notiz zum Zustand des Hauses'],
      items: ['Wöchentlicher Besuch und Fotobericht', 'Abstimmung von Hauspersonal und Handwerkern', 'Vorrangige Sichtprüfung nach einem Sturm', 'Monatliche schriftliche Zustandsnotiz'],
    },
  ],
}

function englishTiers(): readonly [PlanTierCopy, PlanTierCopy, PlanTierCopy] {
  return plans.map((plan) => ({
    name: plan.name,
    visits: plan.visits,
    visitsPerYear: plan.visitsPerYear,
    description: plan.description,
    highlights: plan.highlights,
    items: plan.items,
  })) as unknown as readonly [PlanTierCopy, PlanTierCopy, PlanTierCopy]
}

export function planPresentation(locale: Locale) {
  const tiers = locale === 'en' ? englishTiers() : translated[locale]
  const labels = priceLabels[locale]
  return tiers.map((tier, index) => ({
    ...tier,
    gross: formatMoney(plans[index].grossPrice, locale),
    net: formatMoney(plans[index].price, locale),
    grossSuffix: labels.perMonthInclVat,
    netSuffix: labels.plusVat,
  }))
}
