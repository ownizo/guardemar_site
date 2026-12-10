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
  servicesEyebrow: string
  servicesTitle: string
  onRequestFee: string
  inclVat: string
  plusVat: string
  groups: Record<string, { heading: string; text: string }>
  extras: Record<string, string>
  services: Record<string, { name: string; description: string }>
  cookieKicker: string
  cookieBody: string
  cookiePolicy: string
  cookieAccept: string
  cookieReject: string
  cookieManage: string
}

const en: UiCopy = {
  heroAssess: 'Request an assessment',
  heroMessage: 'Message Guardemar',
  ctaEyebrow: 'First property assessment',
  ctaTitle: 'Know exactly how your Algarve villa is.',
  ctaText: 'Tell us about the villa and what you need. We will arrange a practical first conversation.',
  ctaButton: 'Request a property assessment',
  ctaWhatsapp: 'WhatsApp us',
  faqEyebrow: 'Frequently asked questions',
  faqTitle: 'Clear answers before you hand over the keys.',
  faqText: 'If the villa or the arrangements are unusual, talk to us. The service is built around the house.',
  trustEyebrow: 'Trust and access',
  trustTitle: 'Clear controls around the villa and your information.',
  trustText: 'The work depends on disciplined access, a written record, and a quote in your hands before anyone starts.',
  trust: [
    { title: 'A written visit', text: 'Every scheduled visit is followed by a report, with photographs, so the recorded condition stays current.' },
    { title: 'Coded keys', text: 'Keys are coded rather than labelled with an address, stored securely, and each use is recorded.' },
    { title: 'You decide the repair', text: 'When something needs attention, we tell you and coordinate the next step only after you approve it.' },
    { title: 'Your information', text: 'Property and access details are used for the service, handled under the GDPR, and shared only with people you have authorised.' },
  ],
  servicesEyebrow: 'On demand',
  servicesTitle: 'Arranged when the regular visit is not the right tool.',
  onRequestFee: 'On request + VAT',
  inclVat: 'incl. VAT',
  plusVat: '+ VAT',
  groups: {
    'home-property': { heading: 'Home and property', text: 'Cleaning, access, outdoor follow-up and weather checks when the villa needs more than the scheduled visit.' },
    'while-away': { heading: 'While you are away', text: 'Practical help between visits, from correspondence and keys to an extraordinary call-out.' },
    'arrival-travel': { heading: 'Arrival and travel', text: 'Arrangements that make the journey and the first hours in the house more straightforward.' },
  },
  extras: {
    'shopping expenses additional': 'shopping at cost',
    'transfer cost additional': 'fare at cost',
    'provider cost additional': 'provider at cost',
  },
  services: {},
  cookieKicker: 'Your privacy',
  cookieBody: 'Essential technologies make this website work. With your permission we may also measure how the site is used. You can accept, refuse, or choose.',
  cookiePolicy: 'Cookie policy',
  cookieAccept: 'Accept all',
  cookieReject: 'Reject optional',
  cookieManage: 'Manage preferences',
}

const pt: UiCopy = {
  heroAssess: 'Pedir uma avaliação',
  heroMessage: 'Escrever à Guardemar',
  ctaEyebrow: 'Primeira avaliação',
  ctaTitle: 'Saiba como está a sua vivenda no Algarve.',
  ctaText: 'Diga-nos o que a vivenda precisa. Marcamos uma primeira conversa prática.',
  ctaButton: 'Pedir uma avaliação',
  ctaWhatsapp: 'WhatsApp',
  faqEyebrow: 'Perguntas frequentes',
  faqTitle: 'Respostas claras antes de entregar as chaves.',
  faqText: 'Se a vivenda ou os arranjos forem fora do habitual, fale connosco. O serviço constrói-se à volta da casa.',
  trustEyebrow: 'Confiança e acesso',
  trustTitle: 'Regras claras à volta da vivenda e dos seus dados.',
  trustText: 'O trabalho assenta num acesso disciplinado, num registo escrito e num orçamento nas suas mãos antes de alguém começar.',
  trust: [
    { title: 'Visita escrita', text: 'Cada visita marcada termina com um relatório e fotografias, para o estado registado se manter actual.' },
    { title: 'Chaves codificadas', text: 'As chaves são codificadas, sem morada, guardadas em segurança, e cada utilização fica registada.' },
    { title: 'A reparação decide-a o proprietário', text: 'Quando algo pede atenção, dizemos e só coordenamos o passo seguinte depois da sua aprovação.' },
    { title: 'Os seus dados', text: 'Os dados da vivenda e do acesso servem o serviço, ao abrigo do RGPD, e só são partilhados com quem autorizou.' },
  ],
  servicesEyebrow: 'A pedido',
  servicesTitle: 'Quando a visita regular não é a ferramenta certa.',
  onRequestFee: 'Sob consulta + IVA',
  inclVat: 'com IVA',
  plusVat: '+ IVA',
  groups: {
    'home-property': { heading: 'Casa e propriedade', text: 'Limpeza, acessos, acompanhamento no exterior e verificações após o tempo, quando a visita marcada não chega.' },
    'while-away': { heading: 'Enquanto está fora', text: 'Ajuda prática entre visitas, da correspondência e das chaves a uma deslocação extraordinária.' },
    'arrival-travel': { heading: 'Chegada e viagem', text: 'Arranjos que tornam a viagem e as primeiras horas na casa mais simples.' },
  },
  extras: {
    'shopping expenses additional': 'compras ao custo',
    'transfer cost additional': 'viagem ao custo',
    'provider cost additional': 'prestador ao custo',
  },
  services: {
    'mail-care': { name: 'Correio', description: 'Tratamento da correspondência na vivenda, a pedido. Numa visita combinada, o correio pode ser recolhido e, se pedir, fotografado ou digitalizado. Não é uma subscrição mensal. A correspondência não é aberta por rotina.' },
    'pre-arrival-shopping': { name: 'Compras antes da chegada', description: 'Envie a lista antes de viajar e o essencial pode estar à espera. Quantidades, marcas e substituições entram na lista. O valor da Guardemar é à parte. O custo das compras passa pela conta de cliente.' },
    'airport-transfer-coordination': { name: 'Transfer de aeroporto', description: 'Podemos marcar um transfer com um transportador independente, do aeroporto para a vivenda ou no sentido inverso. A Guardemar coordena; não é o operador. A viagem factura-se à parte.' },
    'property-deep-clean-coordination': { name: 'Limpeza profunda', description: 'Uma limpeza profissional extraordinária antes de uma chegada, depois de uma estadia, ou quando a casa precisa de mais atenção. Quem limpa é um prestador externo coordenado pela Guardemar.' },
    'laundry-linen-service': { name: 'Lavandaria e roupa de cama', description: 'Recolha, lavagem profissional e devolução de lençóis e toalhas, para estarem prontos quando regressa. O custo da lavandaria é separado do valor da Guardemar.' },
    'maintenance-visit-contractor-access': { name: 'Acesso para técnicos', description: 'Quando um técnico precisa de entrar na sua ausência, a Guardemar pode estar presente, abrir e ficar durante a visita combinada. É presença e acesso, não supervisão técnica nem garantia do trabalho.' },
    'delivery-installation-attendance': { name: 'Presença numa entrega', description: 'Podemos receber uma entrega combinada e dar acesso à instalação, para não ter de viajar só para abrir a porta. Não certificamos a instalação nem assumimos a responsabilidade técnica do fornecedor.' },
    'vehicle-care': { name: 'Viatura', description: 'Uma verificação visual da viatura deixada na vivenda, a pedido, e, quando estiver combinado e for permitido, medidas simples para a manter pronta. Não é uma subscrição. Não inclui mecânica, reparações nem garantia de bateria.' },
    'pool-garden-contractor-check': { name: 'Após piscina ou jardim', description: 'A seu pedido, uma visita extra depois de a empresa da piscina ou do jardim ter estado, com uma actualização visual. É um acompanhamento, não uma inspecção técnica nem uma garantia.' },
    'key-handover': { name: 'Entrega de chaves', description: 'Uma entrega ou recolha extraordinária de chaves a uma pessoa que o proprietário autorizou, quando o acesso tem de ser dado ou recuperado e não está em Portugal.' },
    'emergency-call-out': { name: 'Deslocação extraordinária', description: 'Quando algo não pode esperar pela visita seguinte, podemos deslocar-nos, conforme a disponibilidade e a situação. Não é cobertura permanente, nem os serviços de emergência, nem uma reparação técnica.' },
    'storm-check': { name: 'Após tempestade', description: 'Uma verificação visual extraordinária depois de vento forte ou chuva intensa, com uma actualização do que está à vista. Não é uma vistoria estrutural nem a garantia de que um dano oculto será encontrado.' },
  },
  cookieKicker: 'A sua privacidade',
  cookieBody: 'Tecnologias essenciais fazem este sítio funcionar. Com a sua autorização, também podemos medir como é usado. Pode aceitar, recusar ou escolher.',
  cookiePolicy: 'Política de cookies',
  cookieAccept: 'Aceitar tudo',
  cookieReject: 'Recusar o opcional',
  cookieManage: 'Gerir preferências',
}

const fr: UiCopy = {
  heroAssess: 'Demander une visite',
  heroMessage: 'Écrire à Guardemar',
  ctaEyebrow: 'Première visite',
  ctaTitle: 'Sachez dans quel état est votre villa en Algarve.',
  ctaText: 'Dites-nous ce dont la villa a besoin. Nous organisons une première conversation concrète.',
  ctaButton: 'Demander une visite',
  ctaWhatsapp: 'WhatsApp',
  faqEyebrow: 'Questions fréquentes',
  faqTitle: 'Des réponses claires avant de remettre les clés.',
  faqText: 'Si la villa ou les arrangements sortent de l’ordinaire, parlez-nous. Le service se construit autour de la maison.',
  trustEyebrow: 'Confiance et accès',
  trustTitle: 'Des règles claires autour de la villa et de vos informations.',
  trustText: 'Le travail repose sur un accès discipliné, un écrit, et un devis entre vos mains avant que quiconque commence.',
  trust: [
    { title: 'Une visite écrite', text: 'Chaque visite prévue se termine par un rapport et des photos, pour que l’état consigné reste à jour.' },
    { title: 'Clés codées', text: 'Les clés sont codées, sans adresse, rangées en sécurité, et chaque usage est noté.' },
    { title: 'Vous décidez de la réparation', text: 'Quand quelque chose demande attention, nous vous le disons et nous ne coordonnons la suite qu’après votre accord.' },
    { title: 'Vos informations', text: 'Les données de la villa et de l’accès servent le service, dans le cadre du RGPD, et ne sont partagées qu’avec les personnes que vous avez autorisées.' },
  ],
  servicesEyebrow: 'À la demande',
  servicesTitle: 'Quand la visite régulière n’est pas le bon outil.',
  onRequestFee: 'Sur demande + TVA',
  inclVat: 'TTC',
  plusVat: '+ TVA',
  groups: {
    'home-property': { heading: 'Maison et extérieur', text: 'Ménage, accès, suivi extérieur et contrôles après le temps, lorsque la visite prévue ne suffit pas.' },
    'while-away': { heading: 'Pendant votre absence', text: 'Une aide concrète entre les visites, du courrier et des clés à un déplacement exceptionnel.' },
    'arrival-travel': { heading: 'Arrivée et trajet', text: 'Des arrangements qui rendent le voyage et les premières heures dans la maison plus simples.' },
  },
  extras: {
    'shopping expenses additional': 'courses au coût',
    'transfer cost additional': 'course au coût',
    'provider cost additional': 'prestataire au coût',
  },
  services: {
    'mail-care': { name: 'Courrier', description: 'Traitement du courrier à la villa, à la demande. Lors d’une visite convenue, le courrier peut être relevé et, si vous le demandez, photographié ou numérisé. Ce n’est pas un abonnement. Le courrier n’est pas ouvert d’office.' },
    'pre-arrival-shopping': { name: 'Courses avant l’arrivée', description: 'Envoyez la liste avant de voyager et l’essentiel peut vous attendre. Quantités, marques et remplacements font partie de la liste. Les honoraires Guardemar sont à part. Le coût des courses passe par le compte client.' },
    'airport-transfer-coordination': { name: 'Transfert aéroport', description: 'Nous pouvons réserver un transfert avec un transporteur indépendant, de l’aéroport à la villa ou dans l’autre sens. Guardemar coordonne ; ce n’est pas le transporteur. La course est facturée à part.' },
    'property-deep-clean-coordination': { name: 'Grand ménage', description: 'Un ménage professionnel extraordinaire avant une arrivée, après un séjour, ou lorsque la maison a besoin de plus d’attention. Le ménage est fait par un prestataire externe coordonné par Guardemar.' },
    'laundry-linen-service': { name: 'Blanchisserie et linge', description: 'Collecte, lavage professionnel et retour des draps et des serviettes, pour qu’ils soient prêts à votre retour. Le coût de la blanchisserie est séparé des honoraires Guardemar.' },
    'maintenance-visit-contractor-access': { name: 'Accès des artisans', description: 'Lorsqu’un artisan doit entrer en votre absence, Guardemar peut être présent, ouvrir et rester pendant la visite convenue. C’est une présence et un accès, pas une supervision technique ni une garantie du travail.' },
    'delivery-installation-attendance': { name: 'Présence pour une livraison', description: 'Nous pouvons recevoir une livraison convenue et donner accès à l’installation, pour que vous n’ayez pas à voyager seulement pour ouvrir. Nous ne certifions pas l’installation et n’assumons pas la responsabilité technique du fournisseur.' },
    'vehicle-care': { name: 'Véhicule', description: 'Un contrôle visuel du véhicule laissé à la villa, à la demande, et, lorsque c’est convenu et permis, des mesures simples pour le garder prêt. Ce n’est pas un abonnement. Pas de mécanique, de réparation ni de batterie garantie.' },
    'pool-garden-contractor-check': { name: 'Après piscine ou jardin', description: 'À votre demande, une visite supplémentaire après le passage du pisciniste ou du jardinier, avec un point visuel. C’est un suivi, pas une inspection technique ni une garantie.' },
    'key-handover': { name: 'Remise de clés', description: 'Une remise ou une récupération extraordinaire de clés à une personne autorisée par le propriétaire, lorsque l’accès doit être donné ou repris et que vous n’êtes pas au Portugal.' },
    'emergency-call-out': { name: 'Déplacement exceptionnel', description: 'Lorsque quelque chose ne peut pas attendre la visite suivante, nous pouvons nous déplacer, selon la disponibilité et la situation. Ce n’est pas une permanence, ni les secours, ni une réparation technique.' },
    'storm-check': { name: 'Après tempête', description: 'Un contrôle visuel extraordinaire après un vent fort ou une pluie intense, avec un point sur ce qui est visible. Ce n’est pas un diagnostic de structure ni la garantie qu’un dommage caché sera trouvé.' },
  },
  cookieKicker: 'Votre vie privée',
  cookieBody: 'Des technologies essentielles font fonctionner ce site. Avec votre accord, nous pouvons aussi mesurer son usage. Vous pouvez accepter, refuser ou choisir.',
  cookiePolicy: 'Politique de cookies',
  cookieAccept: 'Tout accepter',
  cookieReject: 'Refuser l’optionnel',
  cookieManage: 'Gérer les préférences',
}

const de: UiCopy = {
  heroAssess: 'Besichtigung anfragen',
  heroMessage: 'Guardemar schreiben',
  ctaEyebrow: 'Erste Besichtigung',
  ctaTitle: 'Wissen, wie es um Ihre Villa an der Algarve steht.',
  ctaText: 'Sagen Sie uns, was die Villa braucht. Wir vereinbaren ein erstes praktisches Gespräch.',
  ctaButton: 'Besichtigung anfragen',
  ctaWhatsapp: 'WhatsApp',
  faqEyebrow: 'Häufige Fragen',
  faqTitle: 'Klare Antworten, bevor Sie die Schlüssel übergeben.',
  faqText: 'Wenn die Villa oder die Absprachen ungewöhnlich sind, sprechen Sie mit uns. Der Dienst wird um das Haus herum gebaut.',
  trustEyebrow: 'Vertrauen und Zugang',
  trustTitle: 'Klare Regeln um die Villa und um Ihre Angaben.',
  trustText: 'Die Arbeit steht auf diszipliniertem Zugang, einem schriftlichen Protokoll und einem Angebot in Ihrer Hand, bevor jemand anfängt.',
  trust: [
    { title: 'Ein schriftlicher Besuch', text: 'Jeder geplante Besuch endet mit einem Bericht und Fotos, damit der festgehaltene Zustand aktuell bleibt.' },
    { title: 'Kodierte Schlüssel', text: 'Schlüssel sind kodiert, ohne Adresse, sicher verwahrt, und jede Nutzung wird notiert.' },
    { title: 'Sie entscheiden über die Reparatur', text: 'Wenn etwas Aufmerksamkeit braucht, sagen wir es und koordinieren den nächsten Schritt erst nach Ihrer Freigabe.' },
    { title: 'Ihre Angaben', text: 'Daten zu Villa und Zugang dienen dem Dienst, nach der DSGVO, und werden nur an Personen weitergegeben, die Sie beauftragt haben.' },
  ],
  servicesEyebrow: 'Auf Abruf',
  servicesTitle: 'Wenn der reguläre Besuch nicht das richtige Werkzeug ist.',
  onRequestFee: 'Auf Anfrage + MwSt.',
  inclVat: 'inkl. MwSt.',
  plusVat: '+ MwSt.',
  groups: {
    'home-property': { heading: 'Haus und Außenbereich', text: 'Reinigung, Zugang, Nachschau draußen und Kontrollen nach dem Wetter, wenn der geplante Besuch nicht reicht.' },
    'while-away': { heading: 'Während Sie nicht da sind', text: 'Praktische Hilfe zwischen den Besuchen, von Post und Schlüsseln bis zu einem außerordentlichen Einsatz.' },
    'arrival-travel': { heading: 'Anreise und Fahrt', text: 'Absprachen, die die Reise und die ersten Stunden im Haus einfacher machen.' },
  },
  extras: {
    'shopping expenses additional': 'Einkauf zum Selbstkostenpreis',
    'transfer cost additional': 'Fahrt zum Selbstkostenpreis',
    'provider cost additional': 'Anbieter zum Selbstkostenpreis',
  },
  services: {
    'mail-care': { name: 'Post', description: 'Umgang mit der Post an der Villa, auf Abruf. Bei einem vereinbarten Besuch kann Post eingesammelt und, wenn Sie es wünschen, fotografiert oder eingescannt werden. Das ist kein monatliches Abonnement. Post wird nicht routinemäßig geöffnet.' },
    'pre-arrival-shopping': { name: 'Einkauf vor der Anreise', description: 'Schicken Sie die Liste vor der Reise, und das Nötige kann bereitstehen. Mengen, Marken und Ersatz gehören auf die Liste. Das Guardemar-Honorar steht daneben. Die Einkaufskosten laufen über das Kundenkonto.' },
    'airport-transfer-coordination': { name: 'Flughafentransfer', description: 'Wir können einen Transfer mit einem unabhängigen Fahrer buchen, vom Flughafen zur Villa oder zurück. Guardemar koordiniert und ist nicht der Betreiber. Die Fahrt wird getrennt berechnet.' },
    'property-deep-clean-coordination': { name: 'Grundreinigung', description: 'Eine außerordentliche professionelle Reinigung vor einer Anreise, nach einem Aufenthalt oder wenn das Haus mehr Aufmerksamkeit braucht. Gereinigt wird von einem externen Anbieter, den Guardemar koordiniert.' },
    'laundry-linen-service': { name: 'Wäscherei und Bettwäsche', description: 'Abholung, professionelle Wäsche und Rückgabe von Bettwäsche und Handtüchern, damit sie bei Ihrer Rückkehr bereit sind. Die Wäscherei wird getrennt vom Guardemar-Honorar berechnet.' },
    'maintenance-visit-contractor-access': { name: 'Zugang für Handwerker', description: 'Wenn ein Handwerker in Ihrer Abwesenheit hineinmuss, kann Guardemar da sein, öffnen und während des vereinbarten Besuchs bleiben. Das ist Anwesenheit und Zugang, keine technische Aufsicht und keine Garantie der Arbeit.' },
    'delivery-installation-attendance': { name: 'Anwesenheit bei einer Lieferung', description: 'Wir können eine vereinbarte Lieferung annehmen und Zugang für die Installation geben, damit Sie nicht nur zum Aufschließen reisen müssen. Wir zertifizieren die Installation nicht und übernehmen nicht die technische Verantwortung des Lieferanten.' },
    'vehicle-care': { name: 'Fahrzeug', description: 'Eine Sichtprüfung des an der Villa gelassenen Fahrzeugs, auf Abruf, und, wenn vereinbart und erlaubt, einfache Maßnahmen, damit es bereit bleibt. Das ist kein Abonnement. Keine Mechanik, keine Reparatur und keine garantierte Batterie.' },
    'pool-garden-contractor-check': { name: 'Nach Pool oder Garten', description: 'Auf Ihren Wunsch ein zusätzlicher Besuch, nachdem die Pool- oder Gartenfirma da war, mit einem visuellen Stand. Das ist eine Nachschau, keine technische Prüfung und keine Garantie.' },
    'key-handover': { name: 'Schlüsselübergabe', description: 'Eine außerordentliche Übergabe oder Abholung von Schlüsseln an eine vom Eigentümer benannte Person, wenn der Zugang gegeben oder zurückgeholt werden muss und Sie nicht in Portugal sind.' },
    'emergency-call-out': { name: 'Außerordentlicher Einsatz', description: 'Wenn etwas nicht bis zum nächsten Besuch warten kann, können wir kommen, je nach Verfügbarkeit und Lage. Das ist keine Dauerbereitschaft, kein Rettungsdienst und keine technische Reparatur.' },
    'storm-check': { name: 'Nach einem Sturm', description: 'Eine außerordentliche Sichtprüfung nach starkem Wind oder heftigem Regen, mit einem Stand zu dem, was sichtbar ist. Das ist kein Tragwerksgutachten und keine Garantie, dass ein verborgener Schaden gefunden wird.' },
  },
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
