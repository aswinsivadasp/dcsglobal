# DCS Global Services

The Next.js App Router builds the [Attestation Online](https://attestationonline.com/) site from a local catalogue of 244 pages. Normal builds use the files in `data/` and `public/` and can run without the original site or the migration cache.

## Run locally

Use Node.js 24 and npm. From the project root, run `npm ci` on a fresh checkout and `npm run dev` to open the development server at [localhost:5000](http://localhost:5000).

## Verify a release

Run these commands in order. The offline checks read the most recent production build.

```sh
npm run check
npm run build
npm test
npm audit
```

Run `npm start` on port 5000, then `npm run test:browser` in a second terminal. If port 5000 is already in use, run the production checks on another port. For example, in PowerShell use the following commands in separate terminals.

```powershell
# First terminal
npx next start -H 127.0.0.1 -p 5019

# Second terminal
$env:ORIGIN = "http://127.0.0.1:5019"
npm run test:browser
```

The browser suite uses Playwright with Chrome or Chromium. Set `CHROME_PATH` to the browser executable if it is outside the default locations. The suite checks navigation, responsive layouts, search, forms, accessibility on selected screens, redirects and the 404 response. It inspects prepared quote links without contacting DCS.

## Maintain the site

- [The URL inventory](docs/inventory.md) explains the legacy paths, redirects and optional crawl. Review changes to the extraction scripts before regenerating `data/pages.json` and `data/redirects.json`. Extraction overwrites both files and the inventory.
- [Service guidance](lib/guidance.ts) supplies visible answers and structured data. Check [the editorial sources](docs/guidance.md) before changing requirements, fees or timing.
- [Contacts](lib/contacts.ts) controls phone, email and WhatsApp destinations. A quote opens a draft that the visitor sends in their own app. The site has no server-side quote inbox.
- [Search terms](lib/search.ts) are shared by service directories and site search. The [search index](app/search-index.json/route.ts) also includes branch addresses and additional services.
- [Brand assets](docs/imagery.md) and [archived forms](docs/downloads.md) are served locally. Preserve public file paths when replacing a form.

Before launch, confirm the [branch details and enquiry channels](docs/contacts.md), review the older service checklists and forms with DCS, and check the legacy host issues listed in the URL inventory. Use a Next.js server or compatible hosting so redirects and image optimisation remain available.

# dcsglobal
