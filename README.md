# Skyline Roofing Co. — Marketing Site & Roof Intelligence

A production-ready marketing site for **Skyline Roofing Co.**, a fictional design-led residential and commercial roofing brand serving the USA, Canada and Australia. The site combines an editorial marketing experience (home, services, projects, about, contact) with **Roof Intelligence** — a genuinely interactive, fully deterministic roof assessment, 3D material studio and illustrative cost estimator.

**Stage 2 is complete:** all six sitemap routes are implemented, the contact form is a validated front-end demo, and Roof Intelligence runs end-to-end in the browser with no AI, no backend and no data leaving the device.

- Full plan, architecture and Stage 2 record: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md)
- QA report, suites and screenshots: `qa-artifacts/` (generated locally, git-ignored)

---

## Quick start

Requires Node 20.19+ (developed on Node 26).

```bash
npm install
npm run dev        # local development at http://localhost:5173
npm run typecheck  # strict TypeScript check
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
```

> On Windows machines with PowerShell script execution disabled, run npm scripts through `cmd /c "npm run build"`.

---

## Routes

| Route | Page |
| --- | --- |
| `/` | **Homepage** — Hero, Services Preview, Featured Projects, Roof Intelligence Preview, About Preview, Contact CTA, Footer. |
| `/services` | Residential & commercial services, five material systems, the five-step roofing process and inspection CTA. |
| `/projects` | Editorial index of **8 labelled illustrative concept studies** with property + material filters, result count, empty state and an accessible `<dialog>` detail view. |
| `/about` | Brand philosophy, residential/commercial focus, craft principles, customer-first approach and the roofing process. No invented credentials, years, staff, awards or offices. |
| `/roof-intelligence` | **Roof Intelligence** — six-step assessment, lazy-loaded 3D studio and transparent deterministic estimate. |
| `/contact` | Accessible **demo quote form** (validation, local-only success state, payload preview, optional RI summary attachment). Clearly labelled as not connected. |
| Anything else | Branded `NotFoundPage` (lazy) with links back to live routes. |

Every route is lazy-loaded except the homepage. All navigation and CTA destinations resolve.

---

## Roof Intelligence (`/roof-intelligence`)

A six-step, stateful tool (`src/components/ri/RoofIntelligenceApp.tsx`):

1. **Welcome** — property type (residential / commercial) and country (USA / Canada / Australia), with an outline of the process and the no-AI guarantee.
2. **Property details** — country-specific postal validation, measurement unit (ft² / m²) with live conversion, footprint **or** manual roof area, roof shape, pitch and storeys. A live breakdown shows `footprint × shape × slope × overhang`; the footprint is never presented as roof surface area.
3. **Condition** — roof age, existing material, five reported issues and **optional local photos**. Photos are type/size validated (JPG/PNG/WebP, ≤ 8 MB, ≤ 6), previewed with object URLs, removable, and are never uploaded or analysed.
4. **3D studio** — a separate lazy chunk (`RoofStudio`) with React Three Fiber + Three.js. Prebuilt local GLB models (gable, hip, commercial flat), orbit/zoom/pan plus keyboard-friendly rotate/zoom/reset buttons, five materials with procedural canvas textures and distinct colours, realistic vs architectural (clay + edge) modes, and a labelled 2D SVG fallback with an error boundary and WebGL probe. Flat membrane is never offered on a pitched house.
5. **Project scope** — repair / replacement / new installation, with only the options relevant to the property and project type, plus context-appropriate add-on work.
6. **Estimate** — a deterministic range with the full 10-term formula, a line-item basis table, pricing assumptions, FX/regional indices, copy/save-summary actions and a hand-off to the contact form.

### Deterministic engine

All arithmetic lives in `src/lib/roofEstimate.ts` (no network, no AI):

- Geometry: `roofArea = footprint × shapePlanFactor × slopeFactor (1 ÷ cos(pitch)) × overhangFactor`; commercial flat uses slope 1 and a 1.03 overhang allowance.
- Ten cost terms: **Material, Labor, Removal & Disposal, Underlayment, Flashing, Ventilation, Gutters, Additional Work, Condition Allowance, Mobilization**.
- Illustrative USD base rates per m², regional indices (USA 1.00/1.00, Canada 1.08/1.10, Australia 1.12/1.16 material/labor) and fixed planning FX (USD→CAD 1.36, USD→AUD 1.52).
- Repair scope is 15% of roof area clamped to 6–40 m², with a 1.35× labor premium and mobilization.
- Condition allowance is 2.5% per reported issue + 3% for age > 20, capped at 15%; it never applies to new installation.
- Range = central total −10% / +12%, rounded to the nearest 10 in the local currency.
- Every estimate and summary is labelled **illustrative — not a contractor quote, inspection or advice**.

The plain-text summary is stored in `sessionStorage` under `skyline-ri-summary` (`src/lib/riStorage.ts`) and can be attached to the contact form.

---

## Contact form

`/contact` is a front-end-only demo:

- Inline validation with unique error ids, `aria-invalid` / `aria-describedby`, focus move to the first error and a summary alert.
- Country-aware postal validation shared with Roof Intelligence.
- Optional attachment of the saved RI summary (checkbox + remove).
- Success panel confirms **nothing was sent or stored on a server**, shows a copyable payload preview and offers "Start another enquiry".
- The page explicitly states the endpoint is not connected and lists no invented phone, email or address.

---

## Stack and architecture

- **React 19 + TypeScript (strict, `noUnusedLocals` + `noUncheckedIndexedAccess`) + Vite 8**
- **React Router 7** (`BrowserRouter`), central route table in `src/routes.tsx`; every inner page is `React.lazy`
- **Three.js 0.188 + @react-three/fiber 9** — used **only** inside the lazy `RoofStudio` chunk; no `@react-three/drei` (OrbitControls/GLTFLoader/RoomEnvironment imported from `three/examples/jsm`)
- **CSS Modules + design tokens** (`src/styles/tokens.css`, `src/styles/base.css`), no Tailwind or UI kit
- **Self-hosted variable fonts** — Outfit (display) and Manrope (body), subset WOFF2, preloaded
- **Local optimized WebP imagery** with `srcset`/`sizes`, explicit dimensions and lazy loading below the fold
- **Locally built GLB models** in `public/models/` (generated by `scripts/build-models.mjs`; no external model downloads)
- **CSS + IntersectionObserver reveals**; full `prefers-reduced-motion` support
- **Inline SVG icons**; no icon library
- **No AI, chatbot, photo analysis, recommendation API, pricing API, backend or analytics anywhere**

```text
Skyline/
├── docs/BLUEPRINT.md
├── scripts/build-models.mjs        # Generates the three GLB studio models
├── public/
│   ├── brand/  fonts/  images/  models/
│   ├── favicon*, apple-touch-icon.png, robots.txt, sitemap.xml, site.webmanifest
├── src/
│   ├── main.tsx, App.tsx, routes.tsx
│   ├── components/
│   │   ├── layout/                 # Header, Footer, SiteLayout, ScrollToTop
│   │   ├── ui/                     # Button, Icon, Reveal, ResponsiveImage, SectionIntro, ArrowLink
│   │   ├── home/                   # Homepage sections (incl. RI preview)
│   │   ├── pages/                  # PageHero, PageCta, ProcessTimeline
│   │   └── ri/                     # RoofIntelligenceApp, RoofStudio, StudioCanvas, roofTextures
│   ├── data/                       # site, home, services, projects, about, contact, roofIntelligence
│   ├── lib/                        # roofEstimate, riStorage, useReveal, useScrolled, useLockBodyScroll, usePageMeta
│   ├── pages/                      # Home, Services, Projects, About, RoofIntelligence, Contact, NotFound
│   └── styles/{tokens,base}.css
├── index.html
└── qa-artifacts/                   # QA suites, report, logs and screenshots (ignored)
```

### Design system notes

- Palette: Charcoal `#242424`, Orange `#FF7200`, White `#FFFFFF`, ivory `#F4F1EC`.
- `--color-orange-ink: #b84a00` / `--color-orange-accent: #c24e00` are used for orange text on light surfaces to keep ≥ 4.5:1 contrast; brand orange remains for dark surfaces, buttons and decoration.
- Breakpoints shift at 1180, 1080, 1024, 980, 900, 860, 820, 768, 760, 720, 700, 600, 480 and 420px; tested down to 320px.

---

## Accessibility and SEO

- Skip-to-content link, visible focus styles, one `h1` per page, ordered headings and semantic landmarks.
- All form controls have labels; errors use `aria-invalid`/`aria-describedby`/`role="alert"` and focus management; the RI stepper is an ordered list with current/done states and reachable back-navigation.
- The 3D stage is exposed as one labelled `role="img"` region; all camera/material actions have real buttons with `aria-pressed`/labels; a 2D fallback preserves the workflow when WebGL or the model fails.
- The projects detail uses the native `<dialog>` with focus return; the mobile menu has a focus trap, Escape and scroll lock.
- Reduced motion disables reveals, smooth scrolling, spinner animation and hover transforms.
- Per-route title/description/canonical/OG URL via `usePageMeta`; all routes indexable; 404 remains `noindex`.
- `sitemap.xml` lists all six routes; `robots.txt`, manifest, favicons and demo-safe `Organization` JSON-LD are included.
- No fake reviews, ratings, certifications, licences, awards, years, staff counts, phone numbers, emails or addresses.

---

## Performance profile (production build, gzip)

| Chunk | Raw | Gzip | Notes |
| --- | ---: | ---: | --- |
| `index-*.js` (entry + React/Router + homepage) | 297.9 KB | **94.6 KB** | Homepage bundle held at the Stage 1 size |
| `RoofIntelligencePage-*.js` | 59.0 KB | 15.6 KB | RI state machine + steps |
| `roofEstimate-*.js` | 20.9 KB | 7.5 KB | Shared engine (RI + Contact) |
| `RoofStudio-*.js` | 1,020.5 KB | **270.0 KB** | Three.js + R3F — loaded only at step 4 |
| `ProjectsPage-*.js` | 19.7 KB | 6.0 KB | |
| `ContactPage-*.js` | 18.3 KB | 5.9 KB | |
| `AboutPage-*.js` | 12.4 KB | 4.1 KB | |
| `ServicesPage-*.js` + data | ~16.8 KB | ~6.0 KB | |
| Per-route CSS | 1.1–40.7 KB | 0.5–7.6 KB | RI page CSS is the largest at 7.6 KB gzip |

- Three.js never enters the homepage or RI-page chunk; it is isolated in the dynamic `RoofStudio` chunk and requested only when the user reaches the 3D step.
- All imagery is local WebP with responsive sizes; models are local GLB (~74–131 KB each).
- No third-party runtime requests.

---

## QA

The QA tooling lives in `qa-artifacts/` (Playwright-core + system Chrome + axe-core):

- **`qa.mjs`** — master suite: all 7 routes at 1440/1024/768/390/320px for horizontal overflow, axe WCAG 2/2.1 A/AA scans, console/page/HTTP error capture, desktop + mobile screenshots, a six-step mobile RI walk (plus a 320px estimate check), and bundle chunk-isolation/asset checks. It then runs the three suites below and writes `qa-report.json`.
- **`math.test.mjs`** — 55 assertions against the real TypeScript engine (geometry factors, postal rules, all ten cost terms, condition cap, repair clamps/premium, regional/FX indices, conversions, summary text) via Vite's SSR module loader.
- **`fallback.test.mjs`** — 8 browser assertions with WebGL disabled: the labelled 2D fallback renders, no canvas mounts, material controls still work, and the assessment still advances to a valid estimate.
- **`flow.test.mjs`** — 48 browser assertions covering the full RI flow (validation, live geometry, unit conversion, photo type/size validation + previews, 3D canvas/fallback, material/mode controls, scope options, estimate cross-checked against the engine, copy + sessionStorage hand-off), contact validation + success + attached payload, and projects filters/empty state/dialog.
- **`smoke.mjs`** — fast all-route render/error smoke test.

**Final Stage 2 result (production build):** master route scan — 0 axe violations, 0 horizontal-overflow widths, 0 runtime/HTTP errors across all seven routes and the mobile RI walk; `math` 55/55, `flow` 48/48, `fallback` 8/8. Three.js is present only in the lazy `RoofStudio` chunk.

To rerun everything:

```bash
# terminal 1
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort

# terminal 2
node qa-artifacts/qa.mjs
```

Or run the fast pieces separately: `node qa-artifacts/math.test.mjs`, `node qa-artifacts/flow.test.mjs`, `node qa-artifacts/smoke.mjs`.

---

## Before production launch

1. **Replace the placeholder domain** `https://skyline-roofing.example` in `index.html`, `public/robots.txt`, `public/sitemap.xml` and `src/data/site.ts`.
2. **Connect the contact form** to a real endpoint or form service (the UI, validation and payload preview are ready; replace the local success state with a real submission and add consent/privacy copy as required).
3. **Configure SPA fallback** on the host (rewrite unknown paths to `/index.html`) so direct visits to `/services` etc. work; keep real 404 semantics where possible.
4. **Prerender/SSR if deeper SEO matters** — the site is a client-rendered SPA; `usePageMeta` updates document head on navigation.
5. **Add long-term caching** for hashed `/assets/*` and immutable `/fonts/*`, `/images/*`, `/models/*`, `/brand/*`.
6. **Replace demo imagery, models and rates** with approved production assets and verified regional pricing; keep the illustrative-estimate labelling until real pricing/quotes are connected.
7. **Keep the no-AI boundary** — if photo assistance is ever added, it requires a separate, disclosed service, consent flow and privacy review; the current tool is intentionally rule-based.

---

## Brand assets

Original logo deliverables remain untouched in the project root:

- `skyline-logo.svg`
- `skyline-roofing-lockup.svg`
- `skyline-roofing-lockup-outlined.svg`
- `skyline-roofing-lockup-transparent.png`
- `skyline-logo-transparent.png`, `skyline-logo-preview.png`

Production copies used by the site live in `public/brand/`. The lockup is never recoloured; on dark surfaces it sits on an ivory plate.

Photography is representative only, sourced from Unsplash and Pexels for this fictional demo brand, and optimized locally to WebP. All projects, figures, rates and Roof Intelligence outputs are illustrative.
