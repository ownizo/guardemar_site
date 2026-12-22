import { Send } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'

import { enquiryCopy, enquiryServices, type EnquiryService } from '@/i18n/enquiry'
import { renovationFormCopy } from '@/i18n/renovations'
import { catalogue } from '@/i18n'
import { localePath, type Locale } from '@/lib/i18n'
import { trackEvent } from '@/lib/analytics'

export function AssessmentForm({ locale = 'en', renovation = false, compact = false, defaultService, defaultLocation }: { locale?: Locale; renovation?: boolean; compact?: boolean; defaultService?: EnquiryService; defaultLocation?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const started = useRef(false)
  const startedAt = useRef<number | null>(null)
  const submissionId = useRef<string | null>(null)

  function noteStart() {
    if (!started.current) {
      started.current = true
      startedAt.current = Date.now()
      trackEvent('assessment_form_start')
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    const formData = new FormData(event.currentTarget)
    const currentUrl = new URL(window.location.href)
    submissionId.current ||= crypto.randomUUID()
    startedAt.current ||= Date.now()
    // The general form has no project type; the server requires one for renovation enquiries.
    if (!renovation && formData.get('services') === 'Renovations & Interiors') formData.set('project_type', 'Undecided')
    formData.set('submission_id', submissionId.current)
    formData.set('started_at', String(startedAt.current))
    formData.set('source_page', currentUrl.href)
    formData.set('referrer', document.referrer)
    for (const field of ['source', 'medium', 'campaign', 'content', 'term']) formData.set(`utm_${field}`, currentUrl.searchParams.get(`utm_${field}`) ?? '')
    const body = new URLSearchParams(formData as never).toString()

    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
      if (!response.ok) throw new Error()
      trackEvent('assessment_form_submit')
      fetch('/__forms.html', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }).catch(() => console.warn('Netlify form backup storage failed.'))
      window.location.assign(localePath(locale, '/contact/thank-you/'))
    } catch {
      setStatus('error')
    }
  }

  const labels = catalogue(locale).form
  const project = renovationFormCopy[locale]
  const enquiry = enquiryCopy[locale]
  return <form className={compact ? 'assessment-form compact' : 'assessment-form'} name="property-assessment" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit} onFocus={noteStart}>
    <input type="hidden" name="form-name" value="property-assessment" />
    <input type="hidden" name="subject" value={renovation ? "New Guardemar renovation enquiry" : "New Guardemar property assessment enquiry"} />
    <input type="hidden" name="locale" value={locale} />
    {renovation && <input type="hidden" name="services" value="Renovations & Interiors" />}
    <p className="hidden-field"><label>Leave this field empty<input name="bot-field" /></label></p>
    <p className="required-note"><span aria-hidden="true">*</span> {labels.required}</p>
    <div className="form-grid two">
      <label>{labels.firstName} <span aria-hidden="true">*</span><input name="first_name" autoComplete="given-name" required /></label>
      <label>{labels.lastName} <span aria-hidden="true">*</span><input name="last_name" autoComplete="family-name" required /></label>
    </div>
    <div className="form-grid two">
      <label>{labels.email} <span aria-hidden="true">*</span><input name="email" type="email" autoComplete="email" required /></label>
      <label>{labels.phone}<input name="phone" type="tel" autoComplete="tel" /></label>
    </div>
    <div className="form-grid two">
      <label>{labels.location} <span aria-hidden="true">*</span><input name="property_location" required defaultValue={defaultLocation} placeholder={labels.locationPlaceholder} /></label>
      {!renovation && <label>{enquiry.service} <span aria-hidden="true">*</span><select name="services" required defaultValue={defaultService ?? ''}><option value="" disabled>{labels.select}</option>{enquiryServices.map((value, index) => <option value={value} key={value}>{enquiry.options[index]}</option>)}</select></label>}
      {!compact && <label>{labels.propertyType} <span aria-hidden="true">*</span><select name="property_type" required defaultValue=""><option value="" disabled>{labels.select}</option><option value="Villa">{labels.villa}</option><option value="Quinta">{labels.quinta}</option></select></label>}
    </div>
    {renovation && <>
      <label>{project.project} <span aria-hidden="true">*</span><select name="project_type" required defaultValue=""><option value="" disabled>{labels.select}</option>{project.options.map((option, index) => <option value={['Refresh', 'Renovation', 'Interiors', 'Turnkey', 'Undecided'][index]} key={option}>{option}</option>)}</select></label>
      <div className="form-grid two">
        <label>{project.size}<input name="property_size" maxLength={80} /></label>
        <label>{project.timing}<input name="project_timing" maxLength={160} /></label>
      </div>
      <label>{project.budget}<input name="project_budget" maxLength={100} /></label>
    </>}
    <label>{renovation ? project.message : enquiry.message}<span aria-hidden="true"> *</span><textarea name="message" rows={compact ? 4 : 5} placeholder={renovation ? project.placeholder : enquiry.placeholder} required minLength={5} maxLength={5000} /></label>
    <p className="form-privacy-notice">{labels.privacy} <a href="/privacy-policy/">{enquiry.policy}</a></p>
    {!compact && <p className="response-commitment">{labels.commitment}</p>}
    <button className="button primary" disabled={status === 'sending'}>{status === 'sending' ? labels.sending : <>{renovation ? project.cta : enquiry.submit} <Send size={16} /></>}</button>
    <div aria-live="polite">{status === 'error' && <p className="form-error">{labels.error}</p>}</div>
  </form>
}
