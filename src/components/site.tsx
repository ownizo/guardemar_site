import { ArrowRight, ClipboardCheck, LockKeyhole, MessageCircle, PaintRoller } from 'lucide-react'
import type { ReactNode, Ref } from 'react'

import { AssessmentForm } from '@/components/assessment-form'
import { faqs, founder, whatsappHref } from '@/config/site'
import { catalogue } from '@/i18n'
import type { EnquiryService } from '@/i18n/enquiry'
import { uiCopy } from '@/i18n/ui-copy'
import { type AnalyticsEvent, trackEvent } from '@/lib/analytics'
import { localePath, type Locale } from '@/lib/i18n'

export function AnalyticsLink({ href, event, parameters, children, className, ref, ...props }: { href: string; event: AnalyticsEvent; parameters?: Record<string, string>; children: ReactNode; className?: string; 'aria-label'?: string; ref?: Ref<HTMLAnchorElement> }) {
  // WhatsApp opens in a new tab so the visitor keeps the page on desktop.
  const external = href.startsWith('https://wa.me/')
  return <a ref={ref} href={href} className={className} onClick={() => trackEvent(event, parameters)} {...(external ? { target: '_blank', rel: 'noopener' } : {})} {...props}>{children}</a>
}

export function ButtonLink({ to, href, children, variant = 'primary', event, parameters }: { to?: string; href?: string; children: ReactNode; variant?: 'primary' | 'outline' | 'text' | 'light'; event?: AnalyticsEvent; parameters?: Record<string, string> }) {
  const className = `button ${variant}`
  if (href) return <AnalyticsLink href={href} className={className} event={event ?? 'whatsapp_click'} parameters={parameters}>{children}</AnalyticsLink>
  return <a href={to ?? '/contact/'} className={className} onClick={() => event && trackEvent(event, parameters)}>{children}</a>
}

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) { return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div> }

export function PageIntro({ eyebrow, title, text, light = false }: { eyebrow: string; title: string; text: string; light?: boolean }) { return <div className={`page-intro ${light ? 'light' : ''}`}><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{text}</p></div> }

export function PageHero({ eyebrow, title, text, aside, locale = 'en', ctaTo, ctaLabel, whatsappMessage }: { eyebrow: string; title: string; text: string; aside?: string; locale?: Locale; ctaTo?: string; ctaLabel?: string; whatsappMessage?: string }) {
  const ui = uiCopy(locale)
  return <section className="page-hero"><div className="shell page-hero-grid"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{text}</p><div className="button-row"><ButtonLink to={ctaTo ?? localePath(locale, '/contact/')} event="assessment_form_start">{ctaLabel ?? ui.heroAssess}</ButtonLink><ButtonLink href={whatsappHref(whatsappMessage ?? catalogue(locale).chrome.whatsappMessage)} variant="text" parameters={{ page_language: locale }}>{ui.heroMessage} <ArrowRight size={16} /></ButtonLink></div></div>{aside && <div className="page-hero-aside"><span>GUARDEMAR</span><p>{aside}</p></div>}</div></section>
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) { const schema={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.label,item:item.to?`https://guardemar.com${item.to}`:undefined}))};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><nav className="breadcrumbs shell" aria-label="Breadcrumb">{items.map((item, index) => <span key={item.label}>{item.to ? <a href={item.to}>{item.label}</a> : item.label}{index < items.length - 1 && ' / '}</span>)}</nav></> }

export function AssessmentCta({ title, locale = 'en', service, location }: { title?: string; locale?: Locale; service?: EnquiryService; location?: string }) {
  const ui = uiCopy(locale)
  return <section className="assessment-cta" id="enquiry"><div className="shell enquiry-grid"><div><p className="eyebrow">{ui.ctaEyebrow}</p><h2>{title ?? ui.ctaTitle}</h2><p>{ui.ctaText}</p><div className="button-row"><ButtonLink href={whatsappHref(catalogue(locale).chrome.whatsappMessage)} variant="text" parameters={{ page_language: locale }}>{ui.ctaWhatsapp} <ArrowRight size={16} /></ButtonLink></div></div><AssessmentForm locale={locale} compact defaultService={service} defaultLocation={location} /></div></section>
}

export function AuthorCard({ compact = false, showPhoto = false }: { compact?: boolean; showPhoto?: boolean }) { return <aside className={`author-card ${compact ? 'compact' : ''}`}>{showPhoto ? <img className="author-photo" src="/hugo-goncalves.webp" alt="Hugo Gonçalves, founder of Guardemar" width="792" height="1056" loading="lazy" /> : <div className="author-monogram" aria-hidden="true">HG</div>}<div><p className="eyebrow">Written by</p><h2>{founder.name}</h2><strong>{founder.role}</strong><p>{founder.shortBio}</p><a href="/about/hugo-goncalves/">Read about Hugo <ArrowRight size={15} /></a></div></aside> }

// FAQPage schema is emitted only where the full FAQ lives (the service pages),
// so the same questions are not marked up on many URLs.
export function FAQSection({ limit, items = faqs, withSchema = false, locale = 'en' }: { limit?: number; items?: ReadonlyArray<readonly [string, string]>; withSchema?: boolean; locale?: Locale }) {
  const visible = limit ? items.slice(0, limit) : items
  const ui = uiCopy(locale)
  const schema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:visible.map(([question,answer])=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}}))}
  return <section className="section shell">{withSchema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>}<PageIntro eyebrow={ui.faqEyebrow} title={ui.faqTitle} text={ui.faqText} /><div className="faq-list">{visible.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>
}

const trustIcons = [ClipboardCheck, MessageCircle, PaintRoller, LockKeyhole]
export function TrustSection({ locale = 'en' }: { locale?: Locale }) {
  const ui = uiCopy(locale)
  return <section className="section trust-section"><div className="shell"><PageIntro eyebrow={ui.trustEyebrow} title={ui.trustTitle} text={ui.trustText} /><div className="trust-detail-grid">{ui.trust.map(({ title, text }, index) => { const Icon = trustIcons[index] ?? ClipboardCheck; return <article key={title}><Icon size={22}/><h3>{title}</h3><p>{text}</p></article> })}</div></div></section>
}

export function ContentSection({ title, children }: { title: string; children: ReactNode }) { return <section className="content-block"><h2>{title}</h2>{children}</section> }
