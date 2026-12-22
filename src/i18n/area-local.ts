import type { Locale } from '../lib/i18n.ts'

// Facts that differ between municipalities, so area pages do not read as the
// same text with another town name. Tourist tax and Alojamento Local rules were
// checked on 22 December 2026; review them when a council changes its rules.
type LocalBlock = { title: string; items: Array<{ title: string; text: string }> }

export const guideCopy: Record<Locale, { heading: string; checked: string }> = {
  en: { heading: 'Useful guides', checked: 'Local rules checked in December 2026. Confirm the current position with the council.' },
  pt: { heading: 'Guias úteis (em inglês)', checked: 'Regras locais verificadas em dezembro de 2026. Confirme a situação atual junto da câmara municipal.' },
  fr: { heading: 'Guides utiles (en anglais)', checked: 'Règles locales vérifiées en décembre 2026. Confirmez la situation actuelle auprès de la mairie.' },
  de: { heading: 'Nützliche Ratgeber (auf Englisch)', checked: 'Lokale Regeln im Dezember 2026 geprüft. Bitte den aktuellen Stand bei der Gemeinde bestätigen lassen.' },
}

export const guides = {
  al: { slug: 'alojamento-local-rules-lagos-portimao-lagoa-vila-do-bispo', title: { en: 'Alojamento Local rules by council, 2027', pt: 'Regras de Alojamento Local por concelho, 2027', fr: 'Règles d’Alojamento Local par commune, 2027', de: 'Alojamento-Local-Regeln nach Gemeinde, 2027' } },
  winter: { slug: 'winter-villa-maintenance-western-algarve-storms-damp', title: { en: 'Protecting an unoccupied villa in winter', pt: 'Proteger uma vivenda desocupada no inverno', fr: 'Protéger une villa inoccupée en hiver', de: 'Eine unbewohnte Villa im Winter schützen' } },
  renovation: { slug: 'renovation-from-abroad-algarve', title: { en: 'Renovating a villa from abroad', pt: 'Remodelar uma vivenda a partir do estrangeiro', fr: 'Rénover une villa depuis l’étranger', de: 'Eine Villa aus dem Ausland renovieren' } },
  coastInland: { slug: 'coastal-villa-vs-inland-quinta-maintenance-western-algarve', title: { en: 'Coastal villa or inland quinta: what changes', pt: 'Vivenda costeira ou quinta no interior: o que muda', fr: 'Villa côtière ou quinta à l’intérieur : ce qui change', de: 'Küstenvilla oder Quinta im Hinterland: die Unterschiede' } },
} as const satisfies Record<string, { slug: string; title: Record<Locale, string> }>

export type GuideKey = keyof typeof guides

export const renovationGuides: readonly GuideKey[] = ['renovation', 'coastInland', 'winter']

const exposedAreas = new Set(['burgau', 'salema', 'vila-do-bispo', 'sagres'])
export function areaGuides(slug: string): readonly GuideKey[] {
  return exposedAreas.has(slug) ? ['winter', 'renovation', 'al'] : ['al', 'coastInland', 'winter']
}

const blocks: Record<string, Record<Locale, LocalBlock>> = {
  lagos: {
    en: { title: 'What owning a villa or quinta in Lagos actually requires', items: [
      { title: 'Coast and country in one municipality', text: 'In Lagos and Praia da Luz, the work is mostly about humidity and salt on locks, shutters and air-conditioning units. Ten minutes inland, in Bensafrim or Barão de São João, it shifts to boreholes, septic tanks, gravel tracks and clearing the land before the fire season.' },
      { title: 'Letting: no tourist tax at present', text: 'Unlike Portimão and Lagoa, Lagos does not currently charge a municipal tourist tax. The national Alojamento Local obligations still apply in full, including registration, liability insurance of at least €75,000 and guest reporting.' },
    ] },
    pt: { title: 'O que exige, na prática, ter uma vivenda ou quinta em Lagos', items: [
      { title: 'Costa e campo no mesmo concelho', text: 'Em Lagos e na Praia da Luz, o trabalho é sobretudo a humidade e o sal em fechaduras, portadas e aparelhos de ar condicionado. Dez minutos para o interior, em Bensafrim ou Barão de São João, passa para furos, fossas sépticas, caminhos de terra e limpeza do terreno antes da época de incêndios.' },
      { title: 'Arrendar a turistas: sem taxa turística, por agora', text: 'Ao contrário de Portimão e Lagoa, Lagos não cobra atualmente taxa turística municipal. As obrigações nacionais do Alojamento Local mantêm-se todas, incluindo o registo, o seguro de responsabilidade civil de, pelo menos, 75 000 € e a comunicação de hóspedes.' },
    ] },
    fr: { title: 'Ce que demande vraiment une villa ou une quinta à Lagos', items: [
      { title: 'La côte et la campagne dans une même commune', text: 'À Lagos et à Praia da Luz, il s’agit surtout d’humidité et de sel sur les serrures, les volets et les climatiseurs. À dix minutes dans les terres, à Bensafrim ou Barão de São João, ce sont les forages, les fosses septiques, les chemins de terre et le débroussaillement avant la saison des incendies.' },
      { title: 'Location : pas de taxe de séjour pour l’instant', text: 'Contrairement à Portimão et Lagoa, Lagos ne perçoit pas actuellement de taxe de séjour municipale. Les obligations nationales de l’Alojamento Local s’appliquent en totalité : enregistrement, assurance responsabilité civile d’au moins 75 000 € et déclaration des voyageurs.' },
    ] },
    de: { title: 'Was eine Villa oder Quinta in Lagos wirklich verlangt', items: [
      { title: 'Küste und Hinterland in einer Gemeinde', text: 'In Lagos und Praia da Luz geht es vor allem um Feuchte und Salz an Schlössern, Läden und Klimageräten. Zehn Minuten landeinwärts, in Bensafrim oder Barão de São João, sind es Brunnen, Klärgruben, Schotterwege und das Freischneiden des Geländes vor der Brandsaison.' },
      { title: 'Vermietung: derzeit keine Kurtaxe', text: 'Anders als Portimão und Lagoa erhebt Lagos derzeit keine kommunale Touristensteuer. Die nationalen Pflichten des Alojamento Local gelten in vollem Umfang, darunter Registrierung, Haftpflichtversicherung über mindestens 75.000 € und Gästemeldung.' },
    ] },
  },
  portimao: {
    en: { title: 'Local realities for villa owners in Portimão and Alvor', items: [
      { title: 'River-mouth humidity', text: 'Portimão and Alvor are a little more sheltered from Atlantic gales than Sagres, but condensation can be heavy in the damp winter months. An unoccupied house needs regular airing and working dehumidifiers. Towards Mexilhoeira Grande, rural plots add boreholes, fences and land clearing.' },
      { title: 'Letting: a monthly tourist tax declaration', text: 'Portimão charges €2 a night from April to October and €1 from November to March, for guests aged 13 or over and up to seven nights. The operator collects it and submits a monthly form, even when no tax is due. A December 2026 agreement on the 2027 budget also provides for a municipal Alojamento Local regulation to be drafted.' },
    ] },
    pt: { title: 'A realidade local para proprietários em Portimão e Alvor', items: [
      { title: 'Humidade junto à foz', text: 'Portimão e Alvor estão um pouco mais abrigados dos temporais atlânticos do que Sagres, mas a condensação pode ser intensa nos meses húmidos de inverno. Uma casa desocupada precisa de ser arejada com regularidade e de desumidificadores a funcionar. Para os lados da Mexilhoeira Grande, os terrenos rurais acrescentam furos, vedações e limpeza de terrenos.' },
      { title: 'Arrendar a turistas: declaração mensal da taxa turística', text: 'Portimão cobra 2 € por noite de abril a outubro e 1 € de novembro a março, a hóspedes a partir dos 13 anos e até sete noites. O operador cobra a taxa e entrega um formulário mensal, mesmo quando não há valor a pagar. Um acordo de dezembro de 2026 sobre o orçamento de 2027 prevê ainda a elaboração de um regulamento municipal de Alojamento Local.' },
    ] },
    fr: { title: 'La réalité locale pour les propriétaires à Portimão et Alvor', items: [
      { title: 'L’humidité des embouchures', text: 'Portimão et Alvor sont un peu mieux abrités des tempêtes atlantiques que Sagres, mais la condensation peut être forte pendant les mois humides. Une maison inoccupée doit être aérée régulièrement, avec des déshumidificateurs en état de marche. Vers Mexilhoeira Grande, les terrains ruraux ajoutent forages, clôtures et débroussaillement.' },
      { title: 'Location : une déclaration mensuelle de taxe de séjour', text: 'Portimão perçoit 2 € par nuit d’avril à octobre et 1 € de novembre à mars, pour les voyageurs de 13 ans et plus et jusqu’à sept nuits. L’exploitant la collecte et remet un formulaire mensuel, même sans montant dû. Un accord de décembre 2026 sur le budget 2027 prévoit aussi la rédaction d’un règlement municipal de l’Alojamento Local.' },
    ] },
    de: { title: 'Die Lage vor Ort für Eigentümer in Portimão und Alvor', items: [
      { title: 'Feuchte an der Flussmündung', text: 'Portimão und Alvor liegen etwas geschützter vor Atlantikstürmen als Sagres, doch in den feuchten Wintermonaten kann sich viel Kondenswasser bilden. Ein unbewohntes Haus braucht regelmäßiges Lüften und funktionierende Entfeuchter. Richtung Mexilhoeira Grande kommen Brunnen, Zäune und Geländepflege hinzu.' },
      { title: 'Vermietung: monatliche Meldung der Touristensteuer', text: 'Portimão erhebt 2 € pro Nacht von April bis Oktober und 1 € von November bis März, für Gäste ab 13 Jahren und höchstens sieben Nächte. Der Betreiber zieht sie ein und reicht monatlich ein Formular ein, auch wenn nichts zu zahlen ist. Eine Vereinbarung vom Dezember 2026 zum Haushalt 2027 sieht zudem eine kommunale Alojamento-Local-Verordnung vor.' },
    ] },
  },
  'vila-do-bispo': {
    en: { title: 'Managing exposed villas in Vila do Bispo, from Burgau to Sagres', items: [
      { title: 'Front-line Atlantic weather', text: 'From Burgau and Salema out to Sagres, south-westerly winter storms drive rain sideways and carry salt inland. Terrace drains block, exterior metal corrodes quickly and light furniture moves. A closed house here usually needs more frequent visits, and a visual check after storms once access is safe.' },
      { title: 'Natural Park planning rules', text: 'Much of the municipality lies within the Southwest Alentejo and Vicentine Coast Natural Park. Structural or façade work can face strict limits, so the planning question comes before the quote.' },
      { title: 'Letting: have the villa ready first', text: 'We found no municipal tourist tax in Vila do Bispo. Expect the council to inspect the property during the Alojamento Local registration period, so the safety equipment, signage and complaints book should be in place when you apply.' },
    ] },
    pt: { title: 'Gerir vivendas expostas em Vila do Bispo, do Burgau a Sagres', items: [
      { title: 'Tempo atlântico na linha da frente', text: 'Do Burgau e de Salema até Sagres, os temporais de sudoeste trazem chuva horizontal e levam o sal para o interior. Os ralos dos terraços entopem, o metal exterior corrói depressa e o mobiliário leve desloca-se. Uma casa fechada aqui precisa, em regra, de visitas mais frequentes e de uma verificação visual depois das tempestades, quando o acesso é seguro.' },
      { title: 'Regras do Parque Natural', text: 'Grande parte do concelho está no Parque Natural do Sudoeste Alentejano e Costa Vicentina. As obras estruturais ou de fachada podem ter limites apertados, por isso a questão urbanística vem antes do orçamento.' },
      { title: 'Arrendar a turistas: a casa pronta primeiro', text: 'Não encontrámos taxa turística municipal em Vila do Bispo. Conte com uma vistoria da câmara durante o período de registo do Alojamento Local. O equipamento de segurança, a sinalética e o livro de reclamações devem estar prontos quando faz o pedido.' },
    ] },
    fr: { title: 'Gérer des villas exposées à Vila do Bispo, de Burgau à Sagres', items: [
      { title: 'En première ligne face à l’Atlantique', text: 'De Burgau et Salema jusqu’à Sagres, les tempêtes de sud-ouest apportent une pluie horizontale et poussent le sel vers l’intérieur. Les évacuations des terrasses se bouchent, le métal extérieur se corrode vite et le mobilier léger se déplace. Une maison fermée demande ici, en général, des visites plus fréquentes et un contrôle visuel après les tempêtes, lorsque l’accès est sûr.' },
      { title: 'Les règles du Parc naturel', text: 'Une grande partie de la commune se trouve dans le Parc naturel du Sud-Ouest de l’Alentejo et de la Côte Vicentine. Les travaux de structure ou de façade peuvent y être strictement limités : la question de l’urbanisme vient avant le devis.' },
      { title: 'Location : une villa prête d’abord', text: 'Nous n’avons pas trouvé de taxe de séjour municipale à Vila do Bispo. Prévoyez une inspection de la mairie pendant la période d’enregistrement de l’Alojamento Local. Les équipements de sécurité, la signalétique et le livre de réclamations doivent être en place au moment de la demande.' },
    ] },
    de: { title: 'Exponierte Villen in Vila do Bispo verwalten, von Burgau bis Sagres', items: [
      { title: 'Atlantikwetter in erster Reihe', text: 'Von Burgau und Salema bis Sagres treiben Südweststürme den Regen waagerecht und tragen Salz ins Landesinnere. Terrassenabläufe verstopfen, Metall im Freien korrodiert schnell und leichte Möbel verrutschen. Ein geschlossenes Haus braucht hier meist häufigere Besuche und nach Stürmen eine Sichtkontrolle, sobald der Zugang sicher ist.' },
      { title: 'Bauregeln im Naturpark', text: 'Ein großer Teil der Gemeinde liegt im Naturpark Südwest-Alentejo und Costa Vicentina. Arbeiten an Struktur oder Fassade können streng begrenzt sein. Die Baurechtsfrage kommt deshalb vor dem Kostenvoranschlag.' },
      { title: 'Vermietung: zuerst das Haus vorbereiten', text: 'Eine kommunale Touristensteuer haben wir in Vila do Bispo nicht gefunden. Rechnen Sie während der Registrierung des Alojamento Local mit einer Besichtigung durch die Gemeinde. Sicherheitsausstattung, Beschilderung und Beschwerdebuch sollten bei Antragstellung bereitstehen.' },
    ] },
  },
}

export function areaLocal(locale: Locale, slug: string): LocalBlock | undefined {
  return blocks[slug]?.[locale]
}
