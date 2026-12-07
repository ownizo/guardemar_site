import { BookOpen } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { hostingApi } from '@/lib/portal/hosting'

type Recommendation = { name: string; category: string; description?: string; url?: string }
type Guide = Record<string, string | null> & { recommendations?: Recommendation[] }

const textFields: { name: string; label: string; rows?: number; hint?: string }[] = [
  { name: 'welcome_message', label: 'Welcome message', rows: 3 },
  { name: 'meeting_point', label: 'Check-in meeting point', rows: 2, hint: 'Where Guardemar meets guests. Never include door or alarm codes.' },
  { name: 'directions', label: 'Directions', rows: 3 },
  { name: 'directions_url', label: 'Map link (https)' },
  { name: 'parking', label: 'Parking', rows: 2 },
  { name: 'wifi_network', label: 'Wifi network' },
  { name: 'wifi_password', label: 'Wifi password', hint: 'Shown to verified guests from the arrival day only.' },
  { name: 'house_guide', label: 'House guide', rows: 6, hint: 'How things work: heating, air conditioning, hot water, kitchen, TV, shutters…' },
  { name: 'house_rules', label: 'House rules', rows: 4 },
  { name: 'pool_and_outdoor', label: 'Pool and outdoor areas', rows: 3 },
  { name: 'waste_and_recycling', label: 'Rubbish and recycling', rows: 2 },
  { name: 'checkout_instructions', label: 'Check-out instructions', rows: 3 },
  { name: 'emergency_notes', label: 'Emergency notes for this villa', rows: 2, hint: 'E.g. where the water stopcock and fuse board are, nearest health centre.' },
]

// One recommendation per line: Category | Name | Description | https://link
const toLines = (items: Recommendation[] = []) => items.map((item) => [item.category, item.name, item.description ?? '', item.url ?? ''].join(' | ').replace(/( \| )+$/, '')).join('\n')
const fromLines = (value: string): Recommendation[] => value.split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]).map(([category, name, description = '', url = '']) => ({ category, name, description, url }))

export function HostingGuestGuide({ listingId, onNotice }: { listingId: string; onNotice: (notice: { kind: 'success' | 'error'; message: string }) => void }) {
  const [guide, setGuide] = useState<Guide | null>(null)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => { hostingApi<{ guide: Guide | null }>(`listings/${listingId}/guide`).then((data) => setGuide(data.guide ?? {})).catch(() => setGuide({})) }, [listingId])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    const body: Record<string, unknown> = Object.fromEntries(textFields.map((field) => [field.name, String(form.get(field.name) ?? '')]))
    body.recommendations = fromLines(String(form.get('recommendations') ?? ''))
    setPending(true)
    try {
      await hostingApi(`listings/${listingId}/guide`, { method: 'PATCH', body: JSON.stringify(body) })
      setGuide(body as Guide)
      onNotice({ kind: 'success', message: 'Guest guide saved.' })
      setOpen(false)
    } catch (error) { onNotice({ kind: 'error', message: error instanceof Error ? error.message : 'The guest guide could not be saved.' }) }
    finally { setPending(false) }
  }

  const filled = guide ? textFields.filter((field) => guide[field.name]).length : 0
  return <section className="private-panel">
    <div className="panel-heading"><div><h2><BookOpen />Guest guide</h2><p>What the Guardemar agent tells verified guests of this villa. {guide ? `${filled} of ${textFields.length} sections completed · ${guide.recommendations?.length ?? 0} recommendations.` : ''}</p></div><button className="private-secondary compact" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Edit'}</button></div>
    {open && guide && <form className="admin-form hosting-form" onSubmit={save}>
      {textFields.map((field) => <label key={field.name} className={field.rows && field.rows > 2 ? 'span-2' : undefined}>{field.label}{field.hint && <span>{field.hint}</span>}{field.rows ? <textarea name={field.name} rows={field.rows} defaultValue={guide[field.name] ?? ''} /> : <input name={field.name} defaultValue={guide[field.name] ?? ''} />}</label>)}
      <label className="span-2">Local recommendations<span>One per line: Category | Name | Description | https://link</span><textarea name="recommendations" rows={8} defaultValue={toLines(guide.recommendations)} placeholder={'Restaurant | O Camilo | Fresh fish above Praia do Camilo | https://…\nBeach | Praia da Luz | Sheltered family beach, 5 minutes by car'} /></label>
      <div className="form-actions span-2"><button type="button" className="private-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="private-primary" disabled={pending}>{pending ? 'Saving…' : 'Save guest guide'}</button></div>
    </form>}
  </section>
}
