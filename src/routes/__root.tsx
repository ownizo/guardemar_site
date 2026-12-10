import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-ext-400.css'
import '@fontsource/dm-sans/latin-ext-500.css'
import '@fontsource/dm-sans/latin-ext-600.css'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/manrope/latin-ext-400.css'
import '@fontsource/manrope/latin-ext-500.css'
import '@fontsource/manrope/latin-ext-600.css'
import '@fontsource/manrope/latin-ext-700.css'

import { AnalyticsLink } from '@/components/site'
import { CookieConsent } from '@/components/cookie-consent'
import { GoogleAnalytics } from '@/components/google-analytics'
import { SiteVisitCounter } from '@/components/site-visit-counter'
import { WhatsAppButton } from '@/components/whatsapp-button'
import { catalogue } from '@/i18n'
import { business, legalEntity, socialProfiles, whatsappHref } from '@/config/site'
import { openCookieSettings } from '@/lib/consent'
import { englishPathFromLocalized, hasTranslation, localeCodes, localeFromPath, localeMeta, localePath } from '@/lib/i18n'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Guardemar | Villas, Western Algarve' },
      { name: 'theme-color', content: '#18252A' },
      { property: 'og:site_name', content: 'GUARDEMAR' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
    ],
    scripts: [{ type: 'application/ld+json', children: JSON.stringify(business.schema) }],
  }),
  notFoundComponent: NotFound,
  shellComponent: RootDocument,
  component: () => <Outlet />,
})

function LanguageSwitcher({ pathname }: { pathname: string }) {
  const current = localeFromPath(pathname)
  const english = englishPathFromLocalized(pathname)
  const translated = hasTranslation(english)
  return (
    <nav className="lang-switcher" aria-label="Language">
      {localeCodes.map((code) => {
        const href = translated ? localePath(code, english) : localePath(code, '/')
        return <a key={code} href={href} hrefLang={localeMeta[code].hrefLang} lang={localeMeta[code].htmlLang} aria-current={code === current ? 'true' : undefined}>{localeMeta[code].switchLabel}</a>
      })}
    </nav>
  )
}

function Header({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false)
  const locale = localeFromPath(pathname)
  const chrome = catalogue(locale).chrome
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a href={localePath(locale, '/')} className="wordmark" aria-label="Guardemar home">
          <img src="/guardemar-wordmark-light.svg" alt="GUARDEMAR" width="200" height="21" />
        </a>
        <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="Primary navigation">
          {chrome.nav.map((item) => <a key={item.href} href={localePath(locale, item.href)} onClick={() => setOpen(false)}>{item.label}</a>)}
          <LanguageSwitcher pathname={pathname} />
          <Link to="/portal/login" className="client-login-link" onClick={() => setOpen(false)}>{chrome.clientLogin}</Link>
          <a href={localePath(locale, '/contact/')} className="nav-cta" onClick={() => setOpen(false)}>{chrome.request}</a>
        </nav>
        <div className="mobile-actions">
          <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  )
}

const socialIcons: Record<string, React.ReactNode> = {
  facebook: <path d="M14 8.5V6.8c0-.8.5-1.3 1.4-1.3H17V2.3c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.4v1.9H7.3v3.4h2.8V22H14V11.9h2.8l.4-3.4H14Z" fill="currentColor" />,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" /></>,
  linkedin: <path d="M4.6 8.6h3.6V20H4.6V8.6ZM6.4 3a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Zm4 5.6h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5V20h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V20h-3.6V8.6Z" fill="currentColor" />,
}

function SocialLinks() {
  return (
    <div className="footer-social" aria-label="Guardemar on social media">
      {socialProfiles.map((profile) => (
        <a key={profile.network} href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={`Guardemar on ${profile.label}`} title={profile.label}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">{socialIcons[profile.network]}</svg>
        </a>
      ))}
    </div>
  )
}

function Footer({ pathname }: { pathname: string }) {
  const locale = localeFromPath(pathname)
  const chrome = catalogue(locale).chrome
  const extra = [
    { label: locale === 'pt' ? 'Serviços' : locale === 'fr' ? 'Services' : locale === 'de' ? 'Leistungen' : 'Services', href: '/services/' },
    { label: locale === 'pt' ? 'Como funciona' : locale === 'fr' ? 'Déroulement' : locale === 'de' ? 'Ablauf' : 'How it works', href: '/how-it-works/' },
    { label: locale === 'pt' ? 'Agentes' : locale === 'fr' ? 'Agents' : locale === 'de' ? 'Makler' : 'For agents', href: '/for-agents/' },
    { label: locale === 'pt' ? 'Artigos' : locale === 'fr' ? 'Guides' : locale === 'de' ? 'Beiträge' : 'Insights', href: '/blog/' },
    { label: locale === 'pt' ? 'Sobre' : locale === 'fr' ? 'À propos' : locale === 'de' ? 'Über uns' : 'About', href: '/about/' },
    { label: chrome.contact, href: '/contact/' },
  ]
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div><img className="footer-logo" src="/guardemar-logo-light.svg" alt="GUARDEMAR" width="240" height="38" /><p>{chrome.brandLine}</p><p className="footer-tagline">{chrome.footerTagline}</p><p>{chrome.serviceArea}</p><SocialLinks /></div>
        <div><h2>{chrome.explore}</h2>{chrome.nav.map((item) => <a key={item.href} href={localePath(locale, item.href)}>{item.label}</a>)}{extra.map((item) => <a key={item.href} href={item.href === '/blog/' ? '/blog/' : localePath(locale, item.href)}>{item.label}</a>)}<Link to="/portal/login">{chrome.clientLogin}</Link></div>
        <div><h2>{chrome.serviceAreaLabel}</h2><p>{chrome.serviceArea}</p><a href={localePath(locale, '/areas/')}>{chrome.viewAreas}</a></div>
        <div><h2>{chrome.contact}</h2><AnalyticsLink href={business.phoneHref} event="phone_click">{business.phone}</AnalyticsLink><AnalyticsLink href={whatsappHref(chrome.whatsappMessage)} event="whatsapp_click" parameters={{ page_language: locale }}>{`WhatsApp ${business.phone}`}</AnalyticsLink><AnalyticsLink href={business.emailHref} event="email_click">{business.email}</AnalyticsLink><p>{business.addressLines.join(', ')}</p></div>
      </div>
      <div className="shell footer-identity">GUARDEMAR · {legalEntity.legalName} · NIPC {legalEntity.taxId}</div>
      <div className="shell footer-bottom"><span>© {new Date().getFullYear()} {chrome.rights}</span><div><a href="/privacy-policy/">{chrome.privacy}</a><a href="/terms/">{chrome.terms}</a><a href="/cookie-policy/">{chrome.cookies}</a><button type="button" className="footer-cookie-button" onClick={openCookieSettings}>{chrome.cookieSettings}</button></div></div>
    </footer>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const locale = localeFromPath(pathname)
  const chrome = catalogue(locale).chrome
  const isPrivateArea = pathname.startsWith('/portal') || pathname.startsWith('/admin') || pathname.startsWith('/reset-password')
  return <html lang={localeMeta[locale].htmlLang}><head><HeadContent /></head><body>{isPrivateArea ? <main id="main">{children}</main> : <><a className="skip-link" href="#main">{chrome.skip}</a><Header pathname={pathname} /><main id="main">{children}</main><Footer pathname={pathname} /><CookieConsent /><WhatsAppButton /><GoogleAnalytics /><SiteVisitCounter /></>}<Scripts /></body></html>
}

function NotFound() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const chrome = catalogue(localeFromPath(pathname)).chrome
  return <div className="not-found shell"><p className="eyebrow">{chrome.notFoundEyebrow}</p><h1>{chrome.notFoundTitle}</h1><p>{chrome.notFoundText}</p><a href={localePath(localeFromPath(pathname), '/')} className="button primary">{chrome.returnHome}</a></div>
}
