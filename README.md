# REFRATECH website

The site is the Next.js app in [`web/`](web/README.md) (EN / FR / AR), exported
as static files and published on Firebase Hosting (project `refratech-17b70`).

```
web/        the website (Next.js, static export → web/out)
firebase.json  publishes web/out only: clean URLs, cache headers, redirects of the old URLs
brand/      brand material (Instagram charter), not part of the website
docs/       notes (animation inspiration, Arabic content report)
```

## Run, build, deploy

```bash
cd web && npm install
npm run dev            # http://localhost:3000
npm run build          # static site in web/out (24 pages + language redirect pages)
# live site: www.refratech-spa.com, Cloudflare Pages project "refratech-website"
NEXT_PUBLIC_SITE_URL=https://www.refratech-spa.com npm run build
npx wrangler pages deploy out --project-name refratech-website --branch main
```

Test the exported site with Firebase's local server: `firebase emulators:start --only hosting`
(http://localhost:5000). On Windows that emulator ignores the `redirects`/`headers`
rules of firebase.json (a path-separator bug in firebase-tools); Firebase Hosting
itself applies them.

## Old addresses

The old static pages are gone; their URLs keep working:

| Old URL | Now |
| --- | --- |
| `/index.html`, `/about.html`, `/industries.html`, … (`?lang=fr`, `#anchor` kept) | 301 to `/`, `/about`, … then to `/{language}/…` (language = `?lang`, else the remembered one, else English) |
| `/catalogue-ar/…` (Arabic catalogue, removed from the site) | 301 to `/ar` |

## History

The static HTML/CSS/JS version (and its Python tools in `tools/`) was removed on
2026-11-28. It is kept in the Git branch `archive/static-site` and in
`refratech-static-backup-2026-11-28.zip` (Desktop).
