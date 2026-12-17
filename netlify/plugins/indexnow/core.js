import { createHash, randomUUID } from 'node:crypto';
import { readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';

const SITE = 'https://guardemar.com';
const KEY = 'c1a4a8cee184423281fcd35da104e622';
const KEY_FILE = `${KEY}.txt`;
const MANIFEST = 'indexnow-manifest.json';
const API = 'https://api.indexnow.org/indexnow';
const MAX_BATCH = 10000;
const hash = (data) => createHash('sha256').update(data).digest('hex');
const production = ({ IS_LOCAL }) => IS_LOCAL === false && process.env.CONTEXT === 'production';
const pendingPath = () => join(tmpdir(), `guardemar-indexnow-${hash(process.env.DEPLOY_ID || process.env.DEPLOY_URL || process.cwd())}.json`);

function ownUrl(value) {
    const url = new URL(value);
    if (url.origin !== SITE || url.username || url.password || url.search || url.hash) throw new Error(`Unexpected sitemap URL: ${value}`);
    // Only canonical marketing/editorial URLs. Fail closed even if a future sitemap accidentally leaks a private route.
    const path = decodeURIComponent(url.pathname).toLowerCase();
    if (path.split('/').some((part) => /^(?:admin|portal|api|auth|oauth|reset-password|checkout|mcp|stay|i|thank-you|property-assessment)(?:[._-]|$)/.test(part)) || !path.endsWith('/')) throw new Error('Non-public or non-canonical sitemap URL');
    return url.href;
}

const unescapeXml = (str) => str.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (entity) => {
    const named = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
    if (Object.hasOwn(named, entity)) return named[entity];
    const hex = entity.startsWith('&#x');
    return String.fromCodePoint(parseInt(entity.slice(hex ? 3 : 2, -1), hex ? 16 : 10));
});

export function sitemapEntries(xml, kind) {
    const root = kind === 'sitemap' ? 'sitemapindex' : 'urlset';
    if (!new RegExp(`<${root}\\b`).test(xml) || !xml.includes(`</${root}>`)) throw new Error(`Invalid ${root}`);
    const records = [...xml.matchAll(new RegExp(`<${kind}(?:\\s[^>]*)?>([\\s\\S]*?)</${kind}>`, 'g'))];
    return records.map(([, record]) => {
        const loc = record.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
        if (!loc) throw new Error(`Missing sitemap ${kind} location`);
        return { url: ownUrl(unescapeXml(loc)), lastmod: record.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null };
    });
}

async function liveSitemap(token) {
    const response = await get(`${SITE}/sitemap.xml?indexnow=${encodeURIComponent(token)}`);
    if (!response.ok) throw new Error(`Sitemap HTTP ${response.status}`);
    const pages = new Map(sitemapEntries(await response.text(), 'url').map(({ url, lastmod }) => [url, lastmod]));
    if (!pages.size) throw new Error('Empty sitemap: refusing to report removals');
    return pages;
}

function safePath(dir, relative) {
    const root = resolve(dir);
    const path = resolve(root, relative);
    if (!path.startsWith(`${root}${sep}`)) throw new Error('Unsafe output path');
    return path;
}

async function readOptional(root, file) {
    try { return await readFile(safePath(root, file), 'utf8'); }
    catch (error) { if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null; throw error; }
}

async function sourceFiles(root, folder, pattern = /\.(?:tsx?|jsx?|mjs|css|json)$/) {
    let entries;
    try { entries = await readdir(safePath(root, folder), { withFileTypes: true }); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
    const files = [];
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        const path = `${folder}/${entry.name}`;
        if (entry.isDirectory() && !/^(?:admin|portal|server|private)$/.test(entry.name)) files.push(...await sourceFiles(root, path, pattern));
        else if (entry.isFile() && pattern.test(path) && !/\.test\./.test(path)) files.push(path);
    }
    return files;
}

async function digestFiles(root, paths) {
    return hash(JSON.stringify(await Promise.all([...new Set(paths)].sort().map(async (path) => [path, await readOptional(root, path)]))));
}

function routeCandidates(path) {
    const rel = path.replace(/^\/+|\/+$/g, '');
    if (!rel) return ['index'];
    const parts = rel.split('/');
    return [...parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join('.')), parts.join('.'), `${parts.join('.')}.index`];
}

// The sitemap is a dynamic SSR route, so the build does not assume a sitemap.xml or per-page HTML in dist/client.
// Save only hashes of public route sources and listed editorial content. After deployment, join these to the real sitemap.
export async function buildCatalog(sourceRoot, deployId) {
    const sitemapSource = await readOptional(sourceRoot, 'src/lib/sitemap-document.ts');
    if (!sitemapSource) throw new Error('Missing sitemap generator');
    const block = sitemapSource.match(/\bstaticPages\s*=\s*\[([\s\S]*?)\]/)?.[1];
    if (!block) throw new Error('Cannot identify public static routes');
    const staticPaths = [...block.matchAll(/["'](\/[^"']*)["']/g)].map((m) => m[1]);
    if (!staticPaths.length) throw new Error('No public static routes');
    const names = new Set(['$locale.index', '$locale.$', 'areas.$area', 'blog.$slug']);
    for (const path of staticPaths) {
        ownUrl(`${SITE}${path}`);
        for (const name of routeCandidates(path)) names.add(name);
    }
    const routes = {};
    for (const name of [...names].sort()) {
        const content = await readOptional(sourceRoot, `src/routes/${name}.tsx`);
        if (content !== null) routes[name] = hash(content);
    }
    const localeFiles = await sourceFiles(sourceRoot, 'src/i18n');
    const locale = {};
    for (const code of ['en', 'pt', 'fr', 'de']) locale[code] = await digestFiles(sourceRoot, [`src/i18n/${code}.ts`]);
    const shared = await digestFiles(sourceRoot, [
        'src/routes/__root.tsx', 'src/styles.css', 'src/config/site.ts', 'src/config/pages.ts', 'src/config/services.ts',
        'src/config/cookies.ts', 'src/config/legal.ts', 'src/config/optional-services.ts', 'src/lib/seo.ts',
        'src/lib/i18n.ts', 'src/lib/public-paths.ts', 'src/lib/public-redirects.ts', 'src/lib/posts.ts',
        'content-collections.ts', ...localeFiles.filter((file) => !/\/(?:en|pt|fr|de)\.ts$/.test(file)),
        ...await sourceFiles(sourceRoot, 'src/components')
    ]);
    const redirects = await readOptional(sourceRoot, 'src/lib/public-redirects.ts') ?? '';
    const retired = new Set([...redirects.matchAll(/["']\/blog\/([a-z0-9-]+)["']\s*:/g)].map((m) => m[1]));
    const posts = {}, summary = [];
    for (const file of await sourceFiles(sourceRoot, 'content/posts', /\.md$/)) {
        const content = await readOptional(sourceRoot, file);
        const frontmatter = content?.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
        const slug = frontmatter?.match(/^slug:\s*["']?([a-z0-9-]+)["']?\s*$/m)?.[1];
        if (!slug) throw new Error('Cannot identify article slug in Markdown frontmatter');
        if (retired.has(slug) || /^noindex:\s*true\s*$/mi.test(frontmatter)) continue;
        if (Object.hasOwn(posts, slug)) throw new Error('Duplicate article slug');
        posts[slug] = hash(content);
        const readingTime = Math.max(3, Math.ceil(content.slice(content.indexOf(frontmatter) + frontmatter.length).split(/\s+/).length / 210));
        summary.push([slug, hash(frontmatter), readingTime]);
    }
    return { version: 2, deployId, shared, routes, locale, posts, postSummary: hash(JSON.stringify(summary)) };
}

export function snapshotFromSitemap(catalog, sitemap) {
    const pages = {};
    for (const [url, lastmod] of sitemap) {
        const path = new URL(ownUrl(url)).pathname;
        if (!catalog) { pages[url] = { hash: null, lastmod }; continue; }
        const translated = path.match(/^\/(pt|fr|de)(?=\/)/);
        const lang = translated?.[1] ?? 'en';
        const english = translated ? path.slice(translated[0].length) || '/' : path;
        const article = english.match(/^\/blog\/([a-z0-9-]+)\/$/);
        let names = routeCandidates(english);
        if (translated) names = [english === '/' ? '$locale.index' : '$locale.$'];
        else if (article) names.push('blog.$slug');
        else if (/^\/areas\/[^/]+\/$/.test(english)) names.push('areas.$area');
        const route = names.filter((name) => Object.hasOwn(catalog.routes, name)).map((name) => catalog.routes[name]);
        const editorial = article ? [catalog.posts[article[1]] ?? null, catalog.postSummary] : ['/', '/blog/'].includes(english) ? catalog.postSummary : null;
        pages[url] = { hash: hash(JSON.stringify([catalog.shared, catalog.locale.en, catalog.locale[lang], route.length ? route : catalog.routes, editorial, lastmod])), lastmod };
    }
    return { pages };
}

export function changedUrls(previous, current) {
    const changed = [];
    for (const [url, item] of Object.entries(current.pages)) {
        const old = previous.pages[url];
        if (!old || (old.hash ? old.hash !== item.hash : old.lastmod && item.lastmod && old.lastmod !== item.lastmod)) changed.push(url);
    }
    for (const url of Object.keys(previous.pages)) {
        if (!Object.hasOwn(current.pages, url)) changed.push(url);
    }
    return changed.sort();
}

async function get(url) {
    return fetch(url, { signal: AbortSignal.timeout(15000), cache: 'no-store', redirect: 'error', headers: { 'cache-control': 'no-cache' } });
}

function validateCatalog(data) {
    const digest = (v) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
    if (data.version !== 2 || typeof data.deployId !== 'string' || !digest(data.shared) || !digest(data.postSummary)) throw new Error('Invalid production catalog');
    for (const map of [data.routes, data.locale, data.posts]) {
        if (!map || typeof map !== 'object' || Array.isArray(map) || Object.values(map).some((value) => !digest(value))) throw new Error('Invalid production source fingerprints');
    }
    return data;
}

async function previousSnapshot(token) {
    const sitemap = await liveSitemap(`${token}-before`);
    const response = await get(`${SITE}/${MANIFEST}?deploy=${encodeURIComponent(token)}-before`);
    if (response.ok) return snapshotFromSitemap(validateCatalog(await response.json()), sitemap);
    if (response.status !== 404 && response.status !== 410) throw new Error(`Previous snapshot HTTP ${response.status}`);
    return snapshotFromSitemap(null, sitemap);
}

export async function submitUrls(urls, request = fetch, pause = sleep) {
    for (let offset = 0; offset < urls.length; offset += MAX_BATCH) {
        const urlList = urls.slice(offset, offset + MAX_BATCH).map(ownUrl);
        for (let attempt = 0; attempt < 3; attempt++) {
            let response;
            try {
                response = await request(API, {
                    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                    body: JSON.stringify({ host: new URL(SITE).hostname, key: KEY, keyLocation: `${SITE}/${KEY_FILE}`, urlList })
                });
            } catch (error) {
                if (attempt === 2) throw error;
            }
            if (response && [200, 202].includes(response.status)) {
                console.log(`[IndexNow] Accepted ${urlList.length} URL(s), HTTP ${response.status}.`);
                break;
            }
            if (response && (!([429, 500, 502, 503, 504].includes(response.status)) || attempt === 2)) throw new Error(`IndexNow HTTP ${response.status}`);
            await pause(2000 * (attempt + 1));
        }
    }
}

// Save the previous sitemap before publication and publish a new source catalog in the static output.
export async function onPostBuild({ constants }) {
    if (!production(constants)) return;
    const pending = pendingPath();
    try {
        await rm(pending, { force: true });
        const directory = constants.PUBLISH_DIR;
        if ((await readFile(join(directory, KEY_FILE), 'utf8')).trim() !== KEY) throw new Error('Public key missing or invalid');
        const current = await buildCatalog(process.cwd(), process.env.DEPLOY_ID || process.env.DEPLOY_URL || randomUUID());
        let previous = null;
        try { previous = await previousSnapshot(current.deployId); }
        catch (error) { console.warn(`[IndexNow] Previous state unavailable: establishing baseline only (${error.message}).`); }
        await writeFile(join(directory, MANIFEST), JSON.stringify(current));
        await writeFile(pending, JSON.stringify({ current, previous }));
        console.log(`[IndexNow] ${current.deployId}: public source catalog ready; sitemap will be compared after publication.`);
    } catch (error) {
        console.warn(`[IndexNow] Snapshot skipped: ${error.message}`);
    }
}

// Only the confirmed live deployment's actual public sitemap determines eligible URLs.
export async function onSuccess({ constants }) {
    if (!production(constants)) return;
    const pending = pendingPath();
    try {
        const { current, previous } = JSON.parse(await readFile(pending, 'utf8'));
        let verified = false;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const live = await get(`${SITE}/${MANIFEST}?deploy=${encodeURIComponent(current.deployId)}`);
                if (live.ok && (await live.json()).deployId === current.deployId) { verified = true; break; }
            } catch { /* Retry propagation. */ }
            if (attempt < 2) await sleep(5000);
        }
        if (!verified) throw new Error('Deploy not confirmed on canonical production domain');
        const key = await get(`${SITE}/${KEY_FILE}`);
        if (!key.ok || (await key.text()).trim() !== KEY) throw new Error('Published key not accessible');
        const sitemap = await liveSitemap(`${current.deployId}-after`);
        const confirmed = await get(`${SITE}/${MANIFEST}?deploy=${encodeURIComponent(current.deployId)}-confirm`);
        if (!confirmed.ok || (await confirmed.json()).deployId !== current.deployId) throw new Error('Production deployment changed while reading sitemap');
        const urls = previous ? changedUrls(previous, snapshotFromSitemap(current, sitemap)) : [];
        console.log(`[IndexNow] Published key verified; ${sitemap.size} public URLs, ${urls.length} changes.`);
        if (urls.length) await submitUrls(urls);
    } catch (error) {
        // Notification errors must not break the website deployment.
        console.warn(`[IndexNow] Submission skipped or failed: ${error.message}`);
    } finally { await rm(pending, { force: true }).catch(() => {}); }
}
