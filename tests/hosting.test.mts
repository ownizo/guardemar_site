import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { channelFromOta, guestAccessCode, parseIcal } from '../netlify/functions/_hosting-shared.mts'

test('maps channel manager OTA names to hosting channels', () => {
  assert.equal(channelFromOta('BookingCom'), 'booking')
  assert.equal(channelFromOta('Booking.com'), 'booking')
  assert.equal(channelFromOta('Airbnb'), 'airbnb')
  assert.equal(channelFromOta('Expedia'), 'expedia')
  assert.equal(channelFromOta('Hotelbeds'), 'hotelbeds')
  assert.equal(channelFromOta('Something else'), 'other')
})

test('parses iCal events with folded lines and date-only values', () => {
  const events = parseIcal([
    'BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20270701', 'DTEND;VALUE=DATE:20270708',
    'UID:abc-123@airbnb.com', 'SUMMARY:Reserved', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART:20270810T150000Z', 'DTEND:20270815T100000Z', 'UID:long-', ' uid', 'SUMMARY:Airbnb (Not available)', 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n'))
  assert.deepEqual(events, [
    { uid: 'abc-123@airbnb.com', start: '2027-07-01', end: '2027-07-08', summary: 'Reserved' },
    { uid: 'long-uid', start: '2027-08-10', end: '2027-08-15', summary: 'Airbnb (Not available)' },
  ])
})

test('guest access codes avoid ambiguous characters', () => {
  for (let index = 0; index < 50; index += 1) assert.match(guestAccessCode(), /^[A-HJ-NP-Z2-9]{8}$/)
})

test('hosting webhook never stores card data and acknowledges only after saving', async () => {
  const source = await readFile(new URL('../netlify/functions/_hosting-shared.mts', import.meta.url), 'utf8')
  assert.match(source, /guarantee: _discardedCardData/)
  assert.ok(source.indexOf("'booking store'") < source.indexOf('await acknowledgeChannex(database, revisionId)\n    return { revisionId, bookingId'))
})

test('hosting migration prevents overlapping active stays', async () => {
  const sql = await readFile(new URL('../supabase/migrations/20261207100000_create_hosting_bookings.sql', import.meta.url), 'utf8')
  assert.match(sql, /exclude using gist[\s\S]*daterange\(arrival_date, departure_date, '\[\)'\) with &&[\s\S]*where \(status <> 'cancelled'\)/)
})
