// Permanent moves away from the home-watch catalogue. Keys are paths without
// a trailing slash. The middleware and netlify.toml both send slash and
// slashless requests straight to the new page, with no intermediate hop.
export const publicRedirects: Record<string, string> = {
  '/home-watch': '/property-management-algarve/',
  '/home-watch-algarve': '/property-management-algarve/',
  '/key-holding-algarve': '/property-management-algarve/',
  '/holiday-home-checks-algarve': '/property-management-algarve/',
  '/vacant-property-inspections-algarve': '/property-management-algarve/',
  '/property-care': '/property-management-algarve/',
  '/second-home-care-algarve': '/property-management-algarve/',
  '/holiday-home-care': '/property-management-algarve/',
  '/de/home-watch-algarve': '/de/property-management-algarve/',
  '/fr/home-watch-algarve': '/fr/property-management-algarve/',
  '/nl': '/property-management-algarve/',
  '/nl/home-watch-algarve': '/property-management-algarve/',
  '/nl/plans': '/plans/',
  '/blog/home-watch-burgau-salema': '/areas/burgau/',
  '/blog/home-watch-vs-property-management': '/property-management-algarve/',
  '/blog/how-to-brief-property-care-company-algarve': '/how-it-works/',
  '/blog/cameras-alarms-vs-physical-property-visit': '/property-management-algarve/',
  '/blog/closing-algarve-home-after-summer': '/property-management-algarve/',
  '/blog/empty-apartments-portimao-praia-da-rocha': '/areas/portimao/',
  '/blog/empty-algarve-villa-six-months': '/property-management-algarve/',
  '/blog/evidence-file-vacant-algarve-home': '/property-management-algarve/',
  '/blog/ferragudo-riverside-hillside-villas': '/areas/ferragudo/',
  '/blog/holiday-home-inspection-checklist-algarve': '/inspection-checklist/',
  '/blog/how-often-inspect-empty-property-portugal': '/plans/',
  '/blog/key-holding-portugal-overseas-owners': '/property-management-algarve/',
  '/blog/how-to-leave-empty-algarve-home': '/property-management-algarve/',
  '/blog/neighbour-housesitter-or-professional-keyholder': '/property-management-algarve/',
  '/blog/what-photo-report-should-contain': '/property-management-algarve/',
  '/blog/property-care-praia-da-luz-guide': '/areas/praia-da-luz/',
  '/blog/property-care-sagres-west-coast': '/areas/sagres/',
  '/blog/protect-algarve-home-living-abroad': '/property-management-algarve/',
  '/blog/caring-for-second-home-alvor': '/areas/alvor/',
  '/blog/looking-after-second-home-carvoeiro': '/areas/carvoeiro/',
  '/blog/second-home-lagos-maintenance-guide': '/areas/lagos/',
  '/blog/second-home-management-western-algarve': '/property-management-algarve/',
  '/blog/unoccupied-property-clauses-documented-inspections': '/property-management-algarve/',
  '/blog/villa-vs-apartment-what-to-check': '/property-management-algarve/',
  '/blog/rural-village-homes-vila-do-bispo': '/areas/vila-do-bispo/',
  '/blog/winter-algarve-holiday-home': '/property-management-algarve/',
  '/blog/looking-after-holiday-home-algarve': '/property-management-algarve/',
  '/blog/mail-bins-deliveries-empty-home': '/services/',
  '/blog/household-staff-absent-owner-algarve': '/property-management-algarve/',
  '/blog/property-management-cost-algarve': '/plans/',
  '/blog/guardemar-hosting-luxury-villas-lagos-sagres': '/hosting/',
  '/blog/condominium-building-insurance-vs-contents-policy': '/property-management-algarve/',
  '/blog/garages-storage-rooms-algarve-condominiums': '/property-management-algarve/',
  '/blog/small-water-leaks-vacant-homes': '/property-management-algarve/',
  '/blog/burglary-prevention-holiday-homes-western-algarve': '/property-management-algarve/',
  '/blog/art-wine-collections-empty-villa-algarve': '/property-management-algarve/',
  '/blog/privacy-discretion-significant-homes-algarve': '/about/',
}

export const redirectedBlogSlugs = new Set(
  Object.keys(publicRedirects)
    .filter((path) => path.startsWith('/blog/'))
    .map((path) => path.slice('/blog/'.length)),
)

export function publicRedirect(pathname: string): string | null {
  const bare = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  return publicRedirects[bare] ?? null
}
