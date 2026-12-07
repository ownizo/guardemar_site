// Scheduled every 10 minutes:
//  1. sweeps the Channex feed for any unacknowledged booking revision (webhook safety net);
//  2. imports active iCal connections (channels not connected through Channex).
import type { Config } from '@netlify/functions'

import { alertBooking, alertProblem, sweepChannexFeed, syncIcalChannel } from './_hosting-shared.mts'
import { environment, serviceDatabase } from './_subscription-shared.mts'

export default async () => {
  const database = serviceDatabase()

  if (environment('CHANNEX_API_KEY')) {
    try {
      for (const result of await sweepChannexFeed(database)) {
        if ('error' in result) await alertProblem(`Feed Channex — revisão ${result.revisionId}: ${result.error}`)
        else if (!result.skipped && result.bookingId) await alertBooking(database, result.bookingId, result.revisionId)
      }
    } catch (error) {
      console.error('hosting_channex_sweep_failed', error)
    }
  }

  const { data: channels } = await database.from('hosting_channels').select('id,listing_id,channel,ical_url,hosting_listings!inner(status)').eq('method', 'ical').eq('active', true).neq('hosting_listings.status', 'archived')
  for (const channel of channels ?? []) {
    if (!channel.ical_url) continue
    try {
      const result = await syncIcalChannel(database, channel as any)
      for (const bookingId of [...result.created, ...result.cancelled]) await alertBooking(database, bookingId)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      await database.from('hosting_channels').update({ last_error: message }).eq('id', channel.id)
      console.error('hosting_ical_sync_failed', { channelId: channel.id, message })
    }
  }
}

export const config: Config = { schedule: '*/10 * * * *' }
