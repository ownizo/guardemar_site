import type { Config } from '@netlify/functions'
import { Resend } from 'resend'
import { z } from 'zod'

const MAX_BODY_BYTES = 32_000
const MIN_COMPLETION_MS = 2_000
const NOTIFICATION_EMAIL = 'info@guardemar.com'
const FROM_EMAIL = 'Guardemar Website <website@guardemar.com>'
const DELIVERY_FAILURE_MESSAGE = "We couldn't send your enquiry just now. Please try again or contact us directly at info@guardemar.com or +351 928 316 913."

const optionalText = (maximum: number) => z.string().trim().max(maximum).optional().default('')

const enquirySchema = z.object({
  submission_id: z.string().uuid(),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  phone: optionalText(40),
  whatsapp: optionalText(40),
  country: optionalText(100),
  property_location: z.string().trim().min(2).max(160),
  property_type: optionalText(80),
  locale: z.enum(['en', 'pt', 'fr', 'de']).catch('en'),
  property_size: optionalText(80),
  project_type: optionalText(40),
  project_timing: optionalText(160),
  project_budget: optionalText(100),
  pool: optionalText(20),
  garden: optionalText(20),
  occupancy: optionalText(80),
  visit_frequency: optionalText(160),
  inspection_frequency: optionalText(80),
  current_arrangements: optionalText(2_000),
  services: z.array(z.string().trim().min(1).max(100)).max(12).default([]),
  message: optionalText(5_000),
  source_page: optionalText(1_000),
  referrer: optionalText(1_000),
  utm_source: optionalText(200),
  utm_medium: optionalText(200),
  utm_campaign: optionalText(200),
  utm_content: optionalText(200),
  utm_term: optionalText(200),
  started_at: z.coerce.number().int().positive(),
  bot_field: optionalText(200),
}).refine((value) => !value.services.includes('Renovations & Interiors') || (['Refresh', 'Renovation', 'Interiors', 'Turnkey', 'Undecided'].includes(value.project_type) && value.message.length >= 5), { message: 'Please describe the renovation project.' })

export type Enquiry = z.infer<typeof enquirySchema>

type EmailMessage = {
  to?: string
  subject: string
  html: string
  text: string
  replyTo?: string
}

type EmailSender = (message: EmailMessage, idempotencyKey: string) => Promise<void>

type ContactDependencies = {
  now?: () => number
  sendNotification: EmailSender
  sendConfirmation: EmailSender
}

function providerErrorName(error: unknown) {
  return error instanceof Error ? error.name : 'UnknownProviderError'
}

function jsonResponse(body: Record<string, unknown>, status: number) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

function isAllowedOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true

  try {
    const hostname = new URL(origin).hostname
    return hostname === 'guardemar.com'
      || hostname === 'www.guardemar.com'
      || hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname.endsWith('.netlify.app')
  } catch {
    return false
  }
}

function parseEnquiry(body: string) {
  const params = new URLSearchParams(body)
  return enquirySchema.safeParse({
    submission_id: params.get('submission_id') ?? '',
    first_name: params.get('first_name') ?? '',
    last_name: params.get('last_name') ?? '',
    email: params.get('email') ?? '',
    phone: params.get('phone') ?? '',
    whatsapp: params.get('whatsapp') ?? '',
    country: params.get('country') ?? '',
    property_location: params.get('property_location') ?? '',
    property_type: params.get('property_type') ?? '',
    locale: params.get('locale') ?? 'en',
    property_size: params.get('property_size') ?? '',
    project_type: params.get('project_type') ?? '',
    project_timing: params.get('project_timing') ?? '',
    project_budget: params.get('project_budget') ?? '',
    pool: params.get('pool') ?? '',
    garden: params.get('garden') ?? '',
    occupancy: params.get('occupancy') ?? '',
    visit_frequency: params.get('visit_frequency') ?? '',
    inspection_frequency: params.get('inspection_frequency') ?? '',
    current_arrangements: params.get('current_arrangements') ?? '',
    services: params.getAll('services'),
    message: params.get('message') ?? '',
    source_page: params.get('source_page') ?? '',
    referrer: params.get('referrer') ?? '',
    utm_source: params.get('utm_source') ?? '',
    utm_medium: params.get('utm_medium') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
    utm_content: params.get('utm_content') ?? '',
    utm_term: params.get('utm_term') ?? '',
    started_at: params.get('started_at') ?? '',
    bot_field: params.get('bot-field') ?? '',
  })
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character] ?? character)
}

function cleanSubjectValue(value: string) {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function labelledRows(enquiry: Enquiry, submittedAt: string) {
  const rows: Array<[string, string]> = [
    ['Name', `${enquiry.first_name} ${enquiry.last_name}`],
    ['Email', enquiry.email],
    ['Telephone', enquiry.phone],
    ['WhatsApp', enquiry.whatsapp],
    ['Country of residence', enquiry.country],
    ['Property', enquiry.property_location],
    ['Property type', enquiry.property_type],
    ['Language', enquiry.locale ?? ''],
    ['Approximate property size', enquiry.property_size],
    ['Project type', enquiry.project_type ?? ''],
    ['Preferred timeframe', enquiry.project_timing ?? ''],
    ['Indicative budget', enquiry.project_budget ?? ''],
    ['Pool', enquiry.pool],
    ['Garden', enquiry.garden],
    ['Occupancy status', enquiry.occupancy],
    ['Owner visits Portugal', enquiry.visit_frequency],
    ['Preferred inspection frequency', enquiry.inspection_frequency],
    ['Current arrangements', enquiry.current_arrangements],
    ['Services', enquiry.services.join(', ')],
    ['Message', enquiry.message],
    ['Submission date', submittedAt],
    ['Source page', enquiry.source_page],
    ['Referrer', enquiry.referrer],
    ['UTM source', enquiry.utm_source],
    ['UTM medium', enquiry.utm_medium],
    ['UTM campaign', enquiry.utm_campaign],
    ['UTM content', enquiry.utm_content],
    ['UTM term', enquiry.utm_term],
  ]

  return rows.filter(([, value]) => value.trim().length > 0)
}

export function renderNotificationEmail(enquiry: Enquiry, submittedAt: string) {
  const rows = labelledRows(enquiry, submittedAt)
  const htmlRows = rows.map(([label, value]) => `
    <tr>
      <td style="padding:8px 14px 8px 0;color:#8C6A42;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;vertical-align:top;width:180px;">${escapeHtml(label)}</td>
      <td style="padding:8px 0;color:#172033;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;vertical-align:top;white-space:pre-wrap;">${escapeHtml(value)}</td>
    </tr>`).join('')

  return {
    html: `<!doctype html><html><body style="margin:0;padding:0;background:#f4f6f8;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f6f8;"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:680px;background:#ffffff;border:1px solid #dfe5ea;"><tr><td style="background:#18252A;padding:24px 28px;"><div style="color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;letter-spacing:2px;">GUARDEMAR</div><div style="color:#BB9467;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;margin-top:4px;">VILLA MANAGEMENT, RENOVATIONS AND INTERIORS</div></td></tr><tr><td style="padding:28px;"><div style="color:#8C6A42;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.5px;">NEW WEBSITE ENQUIRY</div><h1 style="color:#18252A;font-family:Arial,Helvetica,sans-serif;font-size:24px;line-height:1.25;margin:8px 0 20px;">New website enquiry</h1><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${htmlRows}</table><p style="border-top:1px solid #dfe5ea;color:#435064;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;margin:22px 0 0;padding-top:18px;">Reply directly to this email to contact the prospective customer.</p></td></tr></table></td></tr></table></body></html>`,
    text: `GUARDEMAR\nVILLA MANAGEMENT, RENOVATIONS AND INTERIORS\n\nNEW WEBSITE ENQUIRY\n\n${rows.map(([label, value]) => `${label}:\n${value}`).join('\n\n')}\n\nReply directly to this email to contact the prospective customer.`,
  }
}

type ConfirmationLocale = Enquiry['locale']

const confirmationCopy: Record<ConfirmationLocale, { subject: string; greeting: (name: string) => string; received: string; next: string; renovation: string; tagline: string }> = {
  en: { subject: "We've received your Guardemar enquiry", greeting: (name) => `Hello ${name},`, received: 'Thank you for contacting Guardemar. Your enquiry has reached us.', next: 'We will read what you sent about your villa and reply by email with the next step.', renovation: 'We will read what you sent and reply by email with the next steps for your renovation and interior design project.', tagline: 'Villa management, renovations and interiors' },
  pt: { subject: 'Recebemos o seu pedido | Guardemar', greeting: (name) => `Olá ${name},`, received: 'Obrigado por contactar a Guardemar. O seu pedido chegou-nos.', next: 'Vamos ler o que nos enviou sobre a sua vivenda e responder por email com o passo seguinte.', renovation: 'Vamos ler o que nos enviou e responder por email com os próximos passos do seu projeto de remodelação e interiores.', tagline: 'Gestão de vivendas, remodelações e interiores' },
  fr: { subject: 'Nous avons bien reçu votre demande | Guardemar', greeting: (name) => `Bonjour ${name},`, received: 'Merci d’avoir contacté Guardemar. Votre demande nous est bien parvenue.', next: 'Nous allons lire vos informations sur la villa et vous répondre par e-mail avec la suite.', renovation: 'Nous allons lire vos informations et vous répondre par e-mail avec la suite pour votre projet de rénovation et d’intérieur.', tagline: 'Gestion de villas, rénovation et intérieur' },
  de: { subject: 'Ihre Anfrage ist eingegangen | Guardemar', greeting: (name) => `Guten Tag ${name},`, received: 'vielen Dank für Ihre Nachricht an Guardemar. Ihre Anfrage ist bei uns eingegangen.', next: 'Wir lesen Ihre Angaben zur Villa und antworten Ihnen per E-Mail mit dem nächsten Schritt.', renovation: 'Wir lesen Ihre Angaben und antworten Ihnen per E-Mail mit den nächsten Schritten für Ihr Renovierungs- und Einrichtungsprojekt.', tagline: 'Villenverwaltung, Renovierung und Interieur' },
}

export function renderConfirmationEmail(firstName: string, renovation = false, locale: ConfirmationLocale = 'en') {
  const copy = confirmationCopy[locale]
  const next = renovation ? copy.renovation : copy.next
  return {
    subject: copy.subject,
    html: `<!doctype html><html lang="${locale}"><body style="margin:0;padding:0;background:#F4F0E7;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border:1px solid #e3dccd;"><tr><td style="background:#18252A;padding:24px 28px;color:#F4F0E7;font-family:Arial,Helvetica,sans-serif;"><div style="font-size:22px;font-weight:bold;letter-spacing:2px;">GUARDEMAR</div><div style="color:#BB9467;font-size:12px;margin-top:4px;">${copy.tagline}</div></td></tr><tr><td style="padding:28px;color:#18252A;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;"><p style="margin:0 0 16px;">${escapeHtml(copy.greeting(firstName))}</p><p>${copy.received}</p><p>${next}</p><p style="font-weight:bold;margin:24px 0 0;">Guardemar</p><p style="margin:0;"><a href="tel:+351928316913" style="color:#8C6A42;">+351 928 316 913</a><br><a href="mailto:info@guardemar.com" style="color:#8C6A42;">info@guardemar.com</a><br><a href="https://guardemar.com" style="color:#8C6A42;">guardemar.com</a></p></td></tr></table></td></tr></table></body></html>`,
    text: `${copy.greeting(firstName)}\n\n${copy.received}\n\n${next}\n\nGuardemar\n${copy.tagline}\n\n+351 928 316 913\ninfo@guardemar.com\nguardemar.com`,
  }
}

export function createContactHandler(dependencies: ContactDependencies) {
  return async (request: Request) => {
    if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405)
    if (!isAllowedOrigin(request)) {
      console.warn('contact_validation_failure', { reason: 'origin' })
      return jsonResponse({ error: 'Unable to accept this enquiry.' }, 403)
    }

    const contentType = request.headers.get('content-type') ?? ''
    if (!contentType.includes('application/x-www-form-urlencoded')) {
      console.warn('contact_validation_failure', { reason: 'content_type' })
      return jsonResponse({ error: 'Invalid form submission.' }, 415)
    }

    const declaredLength = Number(request.headers.get('content-length') ?? 0)
    if (declaredLength > MAX_BODY_BYTES) {
      console.warn('contact_validation_failure', { reason: 'payload_size' })
      return jsonResponse({ error: 'The enquiry is too large.' }, 413)
    }

    const body = await request.text()
    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
      console.warn('contact_validation_failure', { reason: 'payload_size' })
      return jsonResponse({ error: 'The enquiry is too large.' }, 413)
    }

    const parsed = parseEnquiry(body)
    if (!parsed.success) {
      console.warn('contact_validation_failure', { reason: 'fields' })
      return jsonResponse({ error: 'Please check the required information and try again.' }, 400)
    }

    const enquiry = parsed.data
    const now = (dependencies.now ?? Date.now)()
    if (enquiry.bot_field || now - enquiry.started_at < MIN_COMPLETION_MS) {
      console.warn('contact_validation_failure', { reason: 'spam', submissionId: enquiry.submission_id })
      return jsonResponse({ error: 'Unable to accept this enquiry.' }, 400)
    }

    console.info('contact_submission_accepted', { submissionId: enquiry.submission_id })
    const submittedAt = new Date(now).toLocaleString('en-GB', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'Europe/Lisbon',
    })
    const notification = renderNotificationEmail(enquiry, submittedAt)
    const propertyLocation = cleanSubjectValue(enquiry.property_location)
    const renovation = enquiry.services.includes('Renovations & Interiors')

    try {
      await dependencies.sendNotification({
        replyTo: enquiry.email,
        subject: renovation ? `New Guardemar renovation enquiry — ${propertyLocation}` : propertyLocation ? `New Guardemar enquiry — ${propertyLocation}` : 'New Guardemar website enquiry',
        ...notification,
      }, `guardemar-notification-${enquiry.submission_id}`)
      console.info('contact_notification_accepted', { submissionId: enquiry.submission_id })
    } catch (error) {
      console.error('contact_email_provider_failure', {
        stage: 'notification',
        submissionId: enquiry.submission_id,
        errorType: providerErrorName(error),
      })
      return jsonResponse({ error: DELIVERY_FAILURE_MESSAGE }, 502)
    }

    const confirmation = renderConfirmationEmail(enquiry.first_name, renovation, enquiry.locale)
    try {
      await dependencies.sendConfirmation({
        to: enquiry.email,
        ...confirmation,
      }, `guardemar-confirmation-${enquiry.submission_id}`)
      console.info('contact_confirmation_accepted', { submissionId: enquiry.submission_id })
    } catch (error) {
      console.error('contact_email_provider_failure', {
        stage: 'confirmation',
        submissionId: enquiry.submission_id,
        errorType: providerErrorName(error),
      })
      return jsonResponse({ error: DELIVERY_FAILURE_MESSAGE }, 502)
    }

    return jsonResponse({ ok: true }, 200)
  }
}

export default async function handler(request: Request) {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    console.error('contact_email_provider_failure', { stage: 'configuration', errorType: 'MissingResendApiKey' })
    return jsonResponse({ error: DELIVERY_FAILURE_MESSAGE }, 503)
  }

  const resend = new Resend(apiKey)
  const sendEmail: EmailSender = async (message, idempotencyKey) => {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: message.to || NOTIFICATION_EMAIL,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    }, { idempotencyKey })

    if (result.error) {
      const providerError = new Error('Resend rejected the email request.')
      providerError.name = result.error.name
      throw providerError
    }
    if (!result.data?.id) {
      const providerError = new Error('Resend did not return an email identifier.')
      providerError.name = 'MissingResendEmailId'
      throw providerError
    }
  }

  return createContactHandler({
    sendNotification: (message, key) => sendEmail({ ...message, to: NOTIFICATION_EMAIL }, key),
    sendConfirmation: sendEmail,
  })(request)
}

export const config: Config = {
  path: '/api/contact',
  method: 'POST',
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: ['ip', 'domain'],
    windowLimit: 5,
    windowSize: 60,
  },
}
