import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const source = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')

// The sale of plans is closed and its API is gone. The accepted records stay in
// the database, so the rules that protect them are still checked here.

test('the SQL RPC returns real subscription/acceptance table IDs, not swapped', async () => {
  const migration = await source('../supabase/migrations/20260905120000_create_subscription_and_payment_domain.sql')
  assert.match(migration, /returning \* into subscription_record;/)
  assert.match(migration, /returning \* into acceptance_record;/)
  assert.match(migration, /return jsonb_build_object\('subscriptionId', subscription_record\.id, 'acceptanceId', acceptance_record\.id\);/)
})

test('the two records are linked in both directions before the RPC returns', async () => {
  const migration = await source('../supabase/migrations/20260905120000_create_subscription_and_payment_domain.sql')
  assert.match(migration, /insert into public\.service_agreement_acceptances \(\s*subscription_id, user_id, client_id, property_id, terms_version/)
  assert.match(migration, /\) values \(\s*subscription_record\.id, actor_user_id, client_record\.id, property_record\.id, terms_record\.version,/)
  assert.match(migration, /update public\.service_subscriptions\s*set agreement_acceptance_id = acceptance_record\.id/)
})

test('a retry with the same idempotency key returns the SAME subscription/acceptance IDs and creates nothing new', async () => {
  const migration = await source('../supabase/migrations/20260905120000_create_subscription_and_payment_domain.sql')
  const retryBranch = migration.match(/select \* into subscription_record from public\.service_subscriptions\s*where acceptance_idempotency_key = acceptance_idempotency and created_by = actor_user_id;\s*if found then\s*return jsonb_build_object\('subscriptionId', subscription_record\.id, 'acceptanceId', subscription_record\.agreement_acceptance_id\);\s*end if;/)
  assert.ok(retryBranch, 'idempotent retry branch must return existing IDs before any insert')
})

test('acceptance_idempotency_key is unique, so duplicate acceptances/subscriptions cannot be created by a retried request', async () => {
  const migration = await source('../supabase/migrations/20260905120000_create_subscription_and_payment_domain.sql')
  assert.match(migration, /acceptance_idempotency_key uuid not null unique/)
  assert.match(migration, /subscription_id uuid not null unique references public\.service_subscriptions\(id\)/)
})

