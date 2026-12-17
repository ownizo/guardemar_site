import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildCatalog, snapshotFromSitemap, changedUrls, sitemapEntries, submitUrls, onPostBuild, onSuccess } from '../netlify/plugins/indexnow/core.js';

const site = 'https://guardemar.com';
const url = (path) => `${site}${path}`;
const page = (hash, lastmod = null) => ({ hash, lastmod });

test('detects added, updated, deleted and unchanged sitemap pages', () => {
    const old = { pages: { [url('/')]: page('same'), [url('/updated/')]: page('old'), [url('/deleted/')]: page('old') } };
    const current = { pages: { [url('/')]: page('same'), [url('/updated/')]: page('new'), [url('/added/')]: page('new') } };
    assert.deepEqual(changedUrls(old, current), [url('/added/'), url('/deleted/'), url('/updated/')]);
    assert.deepEqual(changedUrls(current, current), []);
});

test('first deploy compares sitemap membership and changed lastmod only', () => {
    const old = { pages: { [url('/')]: page(null), [url('/dated/')]: page(null, '2026-01-01'), [url('/removed/')]: page(null) } };
    const current = { pages: { [url('/')]: page('hash'), [url('/dated/')]: page('hash', '2026-02-01'), [url('/new/')]: page('new') } };
    assert.deepEqual(changedUrls(old, current), [url('/dated/'), url('/new/'), url('/removed/')]);
});

test('reads canonical sitemap loc only, rejecting a foreign domain', () => {
    assert.deepEqual(sitemapEntries(`<urlset xmlns="x"><url><loc>${url('/')}</loc><xhtml:link href="https://other.invalid"/><lastmod>2026-01-01</lastmod></url></urlset>`, 'url'), [{ url: url('/'), lastmod: '2026-01-01' }]);
    assert.throws(() => sitemapEntries('<urlset><url><loc>https://other.invalid/</loc></url></urlset>', 'url'));
    assert.throws(() => sitemapEntries('<html></html>', 'url'));
});

test('uses the live SSR sitemap and individual Markdown fingerprints without static HTML', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'indexnow-test-'));
    try {
        for (const folder of ['src/lib', 'src/routes', 'src/components/portal', 'src/i18n', 'content/posts']) await mkdir(join(dir, folder), { recursive: true });
        const write = (p, value) => writeFile(join(dir, p), value);
        const md = (slug, body, extra = '') => `---\nslug: "${slug}"\ntitle: "Example"\n${extra}---\n${body}`;
        await write('src/lib/sitemap-document.ts', "export const staticPages = ['/', '/about/', '/blog/']");
        await write('src/lib/public-redirects.ts', "const redirects = {'/blog/retired': '/about/'};");
        await write('src/routes/index.tsx', 'home');
        await write('src/routes/about.index.tsx', 'about');
        await write('src/routes/blog.$slug.tsx', 'article template');
        await write('src/routes/$locale.$.tsx', 'localized article');
        await write('src/routes/portal.tsx', 'private route');
        await write('src/components/portal/private.tsx', 'private component');
        await write('content/posts/one.md', md('one', 'original'));
        await write('content/posts/two.md', md('two', 'unchanged'));
        await write('content/posts/draft.md', md('draft', 'not indexable', 'noindex: true\n'));
        await write('content/posts/retired.md', md('retired', 'redirected'));
        const sitemap = new Map([['/', '/about/', '/blog/one/', '/blog/two/', '/pt/about/'].map((path) => [url(path), '2026-01-01'])].flat());
        const first = await buildCatalog(dir, 'first');
        assert.deepEqual(Object.keys(first.posts).sort(), ['one', 'two']);
        assert.ok(!Object.hasOwn(first.routes, 'portal'));
        const firstPages = snapshotFromSitemap(first, sitemap);
        await write('content/posts/one.md', md('one', 'updated'));
        const second = await buildCatalog(dir, 'second');
        assert.deepEqual(changedUrls(firstPages, snapshotFromSitemap(second, sitemap)), [url('/blog/one/')]);
        await write('src/components/portal/private.tsx', 'private change');
        const third = await buildCatalog(dir, 'third');
        assert.deepEqual(changedUrls(snapshotFromSitemap(second, sitemap), snapshotFromSitemap(third, sitemap)), []);
        await write('src/routes/about.index.tsx', 'about changed');
        const fourth = await buildCatalog(dir, 'fourth');
        assert.deepEqual(changedUrls(snapshotFromSitemap(third, sitemap), snapshotFromSitemap(fourth, sitemap)), [url('/about/')]);
        assert.throws(() => snapshotFromSitemap(fourth, new Map([[url('/portal/'), null]])), /Non-public/);
    } finally { await rm(dir, { recursive: true, force: true }); }
});

test('rejects private and slashless URLs even if present in a sitemap', () => {
    for (const path of ['/admin/', '/portal/', '/reset-password/', '/pt/portal/', '/contact/thank-you/', '/about']) {
        assert.throws(() => sitemapEntries(`<urlset><url><loc>${url(path)}</loc></url></urlset>`, 'url'), /Non-public/);
    }
});

test('submits using the correct host/key, retries temporary errors, accepts 202', async () => {
    const calls = [];
    const fake = async (endpoint, opts) => {
        calls.push({ endpoint, ...JSON.parse(opts.body) });
        return { status: calls.length === 1 ? 429 : 202 };
    };
    await submitUrls([url('/')], fake, async () => {});
    assert.equal(calls.length, 2);
    assert.equal(calls[0].endpoint, 'https://api.indexnow.org/indexnow');
    assert.equal(calls[0].host, 'guardemar.com');
    assert.equal(calls[0].keyLocation, `${site}/${calls[0].key}.txt`);
    assert.deepEqual(calls[0].urlList, [url('/')]);
    await assert.rejects(() => submitUrls([url('/')], async () => ({ status: 403 })), /HTTP 403/);
});

test('local builds and deploy previews do not run the integration', async () => {
    const old = process.env.CONTEXT;
    try {
        process.env.CONTEXT = 'deploy-preview';
        await onPostBuild({ constants: { IS_LOCAL: false } });
        await onSuccess({ constants: { IS_LOCAL: false } });
        process.env.CONTEXT = 'production';
        await onPostBuild({ constants: { IS_LOCAL: true } });
        await onSuccess({ constants: { IS_LOCAL: true } });
    } finally {
        if (old === undefined) delete process.env.CONTEXT;
        else process.env.CONTEXT = old;
    }
});

test('Netlify entry exports only recognized lifecycle hooks', async () => {
    const entry = await import('../netlify/plugins/indexnow/index.js');
    assert.deepEqual(Object.keys(entry).sort(), ['onPostBuild', 'onSuccess']);
    assert.equal(typeof entry.onPostBuild, 'function');
    assert.equal(typeof entry.onSuccess, 'function');
});
