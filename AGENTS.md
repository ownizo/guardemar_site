# GUARDEMAR Website

## Overview

Production marketing and editorial website for GUARDEMAR, which sells three services for villas from Carvoeiro to Sagres: property management, Alojamento Local management and renovation works. The site is built with TanStack Start, React 19, TypeScript, Tailwind CSS 4 and Netlify. Public pages are in English, European Portuguese, French and German.

## Architecture

- `src/routes/` contains file-based page routes.
- `src/components/` contains reusable site, form and editorial components.
- `src/config/site.ts` is the source of truth for business details, service areas and FAQs.
- `src/config/pages.ts` holds the AI assistants page; legal pages are in `src/config/legal.ts` and service copy in `src/i18n/`.
- `content/posts/` contains Markdown articles processed by Content Collections.
- `content-collections.ts` defines article frontmatter and calculated reading time.
- `public/__forms.html` registers the assessment form with Netlify Forms.
- `src/routes/sitemap[.]xml.ts` generates the sitemap from static pages, areas and posts; `public/robots.txt` provides crawl controls.
- `src/start.ts` 301-redirects public URLs without a trailing slash to the canonical trailing-slash form.

## Conventions

- Use British English in all customer-facing copy.
- Everything on the site and in the backoffice belongs to one of the three services. Interior design is part of the renovation works. Do not add home staging, home watch, on-demand extras or subscription plans.
- Publish no prices: each service is by written proposal. Keep business details centralised in `src/config/site.ts`.
- Never publish a street address for the operational base: Guardemar holds client keys.
- Internal links to public pages must use the trailing-slash form.
- Use the "Private Estate" palette tokens from `src/styles.css`: carvão `--navy` #18252A, bronze `--bronze` #BB9467 (deeper `--ocean` #8C6A42 for small text on light), champanhe `--champagne` #F4F0E7, azul ardósia `--slate` #667A81. Use `/guardemar-wordmark-light.svg` / `/guardemar-logo-light.svg` on dark backgrounds and `/guardemar-logo.svg` on light ones.
- Keep client-side JavaScript limited to interactions that need it.
- Do not invent testimonials, accreditations, customer counts or commercial terms.
- Distinguish visual inspection and coordination from regulated technical work.
- Every new long page should include a useful conversion opportunity and unique metadata.

## Content Changes

Add blog posts as Markdown with `date`, `title`, `summary`, `categories`, `slug` and `author`; optional `seoTitle` (keep under ~50 characters) and `updated` (ISO date of the last material revision). Use the real publication date. Add service areas to `areas` in `src/config/site.ts`; the sitemap picks them up automatically, but add new static pages to `staticPages` in the sitemap route. Article and area slugs must remain unique.

## Forms and Analytics

The assessment form posts URL-encoded data to `/__forms.html`. Keep all React field names mirrored in the static form skeleton. Analytics events pass through `src/lib/analytics.ts`; integrations can listen to the data layer or `guardemar:analytics` browser event without changing CTA components.

## Validation

The deployment pipeline performs build validation. When changing routes, review generated route compatibility, internal links, metadata, the sitemap and mobile styles together.
