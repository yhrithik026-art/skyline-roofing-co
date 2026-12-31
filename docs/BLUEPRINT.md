# Skyline Roofing Co. — Website Blueprint

**Stage:** 1 of 2 — Planning + Homepage implementation (complete, awaiting approval)  
**Brand:** Skyline Roofing Co. (fictional demo brand)  
**Markets:** USA, Canada, Australia  
**Positioning:** Premium, modern, trustworthy residential and commercial roofing company  
**Visual direction:** Modern Architectural

---

## 1. Repository Analysis

| Item | Finding |
| --- | --- |
| Existing framework | None. Repository contained brand assets only. |
| Existing dependencies | None. |
| Existing code/components | None. |
| Existing brand assets | `skyline-logo.svg` (S + roof monogram), `skyline-roofing-lockup.svg` (editable lockup), `skyline-roofing-lockup-outlined.svg` (outlined lockup), plus PNG previews. |
| Asset handling decision | Preserve all original brand files at the project root; copy production versions into `public/brand/` for the website. The monogram and lockup are never redrawn or recoloured. |

---

## 2. Complete Website Sitemap

| # | Route | Page | Purpose | Stage |
| --- | --- | --- | --- | --- |
| 1 | `/` | Home | Brand introduction, service preview, featured projects, Roof Intelligence preview, about preview and inquiry CTA. | **Stage 1 — implemented now** |
| 2 | `/services` | Services | Residential and commercial roofing capabilities, systems, process and service detail. | Stage 2 |
| 3 | `/projects` | Projects | Filterable editorial portfolio of representative project concepts. | Stage 2 |
| 4 | `/about` | About | Company story, values, approach, coverage and craftsmanship. | Stage 2 |
| 5 | `/roof-intelligence` | Roof Intelligence | Guided roof assessment, 3D material explorer and illustrative regional cost estimator (deterministic, no AI). | Stage 2 |
| 6 | `/contact` | Contact | Quote inquiry form, contact placeholders and next-step guidance. | Stage 2 |

**Stage 1 boundary:** Only `/` is built. The five planned routes render a clearly labelled, reusable `FuturePage` holding view so navigation never breaks and no unfinished page pretends to be complete. Unknown URLs render a proper `NotFound` view.

---

## 3. Navigation Structure

**Primary navigation (desktop and mobile):**

1. Home → `/`
2. Services → `/services`
3. Projects → `/projects`
4. About → `/about`
5. Roof Intelligence → `/roof-intelligence`
6. Contact → `/contact`
7. **Get a Quote** (primary CTA) → `/contact`

**Behaviour**

- Sticky header that sits on ivory at the top of the page and changes to a near-white surface with blur, a fine border and a soft shadow once scrolled.
- Full-screen, keyboard-accessible mobile navigation (below 1081px) with focus trap, Escape-to-close, body scroll lock, route-change close and focus return.
- Active link indicator via `aria-current="page"` (React Router `NavLink`).
- Footer repeats the primary navigation, service links and a back-to-top control.
- No dead `href="#"` links, no invented phone numbers, emails or addresses.

---

## 4. Homepage Section Structure

| Order | Section | Component | Key content / action |
| --- | --- | --- | --- |
| A | Header / Navigation | `Header` | Logo lockup, six nav links, Get a Quote CTA, mobile menu. |
| B | Hero | `Hero` | Full-width architectural photograph with dark scrim, “A higher standard. Overhead.”, supporting copy, Get a Quote + Explore Our Services CTAs, three factual value markers. |
| C | Services Preview | `ServicesPreview` | Residential Roofing and Commercial Roofing cards with strong photography, concise copy, capability tags, one arrow link each to future `/services` anchors. |
| D | Featured Projects | `FeaturedProjects` | Three representative project concepts in an editorial asymmetric grid, dark project-index tile, titles, short descriptions, category meta, links to future `/projects`, and a visible fictional-concept disclaimer. |
| E | Roof Intelligence Preview | `RoofIntelligencePreview` | Dark charcoal feature section explaining Assess → 3D Materials → Illustrative Estimate, currency/market markers (USD/CAD/AUD), deterministic/no-AI note, CSS/SVG concept interface, CTA to future `/roof-intelligence`. No estimator or 3D built. |
| F | About Preview | `AboutPreview` | Portrait craftsmanship image, concise brand introduction, three operating principles, link to future `/about`. |
| G | Contact CTA | `ContactCta` | High-impact orange inquiry panel, “Let’s talk about your roof.”, supporting line, dark Get a Quote button to `/contact`, subtle roofline line drawing, no fake contact data. |
| H | Footer | `Footer` | Deep charcoal footer, original lockup on an ivory plate (never recoloured), short brand line, primary navigation, services links, Roof Intelligence callout, dynamic copyright, image attribution and back-to-top. |

---

## 5. Design System & Visual Direction

### 5.1 Principles

- **Modern architectural editorial:** generous whitespace, strong grid, large-scale typography, wide architectural photography, restrained orange punctuation.
- **Premium restraint:** no stock-template badges, no noisy marquee, no floating chat widgets, no gradient buttons, no glassmorphism.
- **Confident hierarchy:** oversized Outfit display headings with tight tracking; calm Manrope body copy; small uppercase technical labels with generous tracking.
- **Architectural motifs:** hairline rules, index numbers (`01 — Services`), sharp 4–14 px radii, orange measurement marks, asymmetry without chaos.

### 5.2 Colour Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--color-charcoal` | `#242424` | Primary text, dark sections, footer, logo |
| `--color-orange` | `#FF7200` | Accent, primary CTA, panels, highlights, focus on dark |
| `--color-orange-accent` | `#C24E00` | Accessibility tonal variant for large display punctuation on light surfaces (≥ 3:1) |
| `--color-orange-ink` | `#B84A00` | Accessibility tonal variant for small orange text, links/icons and focus rings on light surfaces (≥ 4.5:1) |
| `--color-white` | `#FFFFFF` | Page surface, cards, inverse text |
| `--color-ivory` | `#F4F1EC` | Warm section surface derived for depth (matches logo preview) |
| `--color-charcoal-soft` | `#303030` | Raised dark surfaces |
| `--color-charcoal-deep` | `#1B1B1B` | Footer surface |
| `--color-ink-muted` | `rgba(36,36,36,.68)` | Secondary copy |
| `--color-ink-soft` | `rgba(36,36,36,.66)` | Small technical labels/captions on light surfaces |
| `--color-ink-inverse-muted` | `rgba(255,255,255,.68)` | Secondary copy on dark surfaces |
| `--color-ink-inverse-soft` | `rgba(255,255,255,.56)` | Technical labels/captions on dark surfaces |
| `--color-line` | `rgba(36,36,36,.13)` | Hairlines and dividers |
| `--color-line-strong` | `rgba(36,36,36,.24)` | Stronger rules on light surfaces |
| `--color-line-inverse` | `rgba(255,255,255,.15)` | Hairlines on dark surfaces |

Orange surfaces always pair with charcoal text (or near-solid charcoal at ≥ 90% opacity) to maintain readable contrast. White text is used on charcoal, never for small body text on orange. The original brand orange is preserved everywhere it meets contrast requirements; the two darker tonal variants are limited to text/icons/punctuation on light surfaces.

### 5.3 Typography

| Role | Family | Weights | Notes |
| --- | --- | --- | --- |
| Display headings, numerals, wordmark-style labels | **Outfit** | 500–800 | Geometric sans; matches logo wordmark; tight tracking (`-0.035em` to `-0.05em`) for large headings. |
| Body, navigation, UI, buttons | **Manrope** | 400–700 | Clean, highly readable companion with open counters. |

- Self-hosted variable WOFF2 subsets (`latin`) in `public/fonts/`.
- `font-display: swap`, preload the two primary font files, system fallbacks.
- Fluid type scale via `clamp()`: display up to ~6.5rem, section headings ~3.25rem, body 1rem–1.125rem, eyebrow labels `.75rem`.

### 5.4 Spacing, Grid & Shape

- Container: `min(1320px, 100% - 2 × gutter)`; gutter `clamp(20px, 4.5vw, 64px)`.
- Section rhythm: `clamp(72px, 9vw, 140px)` vertical padding.
- Grid: 12-column desktop, 6-column tablet, 1-column mobile; 24–28px gaps.
- Radii: `4px` buttons, `8px` small UI, `12px` compact media, `16px` cards, `22px` feature panels; pill only for tags.
- Elevation: hairline borders and surface contrast instead of heavy shadows. One soft shadow token for overlapping cards only.
- Motion: subtle `opacity + translateY(16px)` reveals, 180–260ms hover states, no parallax libraries, no autoplay carousels/videos. Reduced-motion disables all transforms and smooth scrolling.

---

## 6. Component Architecture

```
App (BrowserRouter)
└── AppRoutes
    └── SiteLayout (SkipLink, ScrollToTop, Header + mobile menu, <Suspense><Outlet/></Suspense>, Footer)
        ├── HomePage
        │   ├── Hero
        │   ├── ServicesPreview
        │   ├── FeaturedProjects
        │   ├── RoofIntelligencePreview
        │   ├── AboutPreview
        │   └── ContactCta
        ├── FuturePage (lazy — labelled holding view for planned routes)
        └── NotFoundPage (lazy)

Shared UI
├── ButtonLink        (variants: primary, dark, light, ghostLight, outlineDark; sizes sm/md/lg)
├── ArrowLink         (default, inverse, onOrange tones)
├── Icon              (inline SVG icon set: arrows, check, menu, close, roof)
├── SectionIntro      (eyebrow, title, lede, action; inverse, compact, stacked variants)
├── ResponsiveImage   (srcset/sizes, lazy/eager, explicit dimensions)
└── Reveal            (IntersectionObserver wrapper; respects reduced motion)

Brand lockup: Header and Footer render the original `/brand/skyline-roofing-lockup.svg` directly (no recolouring; ivory plate in footer).
```

- Content lives in typed data modules (`src/data/home.ts`, `src/data/plannedPages.ts`) so copy and cards can be edited without touching layout code.
- Route table is centralised in `src/routes.tsx`.
- Page metadata hook sets document title/description on client-side route changes.

---

## 7. Recommended Folder Structure

```
Skyline/
├── docs/BLUEPRINT.md
├── README.md
├── public/
│   ├── brand/                  # Finalized logo & monogram SVG/PNG copies
│   ├── fonts/                  # Self-hosted Outfit + Manrope WOFF2 subsets
│   ├── images/                 # Responsive WebP photography + og-cover.jpg
│   ├── favicon.svg, favicon-64.png, favicon-512.png, apple-touch-icon.png
│   ├── robots.txt, sitemap.xml, site.webmanifest
├── src/
│   ├── main.tsx, App.tsx, routes.tsx, vite-env.d.ts
│   ├── styles/tokens.css, base.css
│   ├── data/site.ts, home.ts, plannedPages.ts
│   ├── lib/useReveal.ts, useScrolled.ts, usePageMeta.ts, useLockBodyScroll.ts
│   ├── components/
│   │   ├── layout/Header.tsx, Footer.tsx, SiteLayout.tsx, ScrollToTop.tsx (+ CSS Modules)
│   │   ├── ui/Button.tsx, ArrowLink.tsx, Icon.tsx, SectionIntro.tsx,
│   │   │        ResponsiveImage.tsx, Reveal.tsx (+ CSS Modules)
│   │   └── home/Hero.tsx, ServicesPreview.tsx, FeaturedProjects.tsx,
│   │       RoofIntelligencePreview.tsx, AboutPreview.tsx, ContactCta.tsx (+ CSS Modules)
│   └── pages/HomePage.tsx, FuturePage.tsx, NotFoundPage.tsx (+ CSS Modules)
├── index.html
├── package.json / package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
└── qa-artifacts/               # QA script, report, screenshots (generated locally, git-ignored)
```

---

## 8. Technology Stack

| Layer | Choice | Reason |
| --- | --- | --- |
| UI | React 19 + TypeScript 7 (strict) | Component reuse, typed content, scalable pages. |
| Build | Vite 8 | Fast dev, hashed production assets, low config. |
| Routing | React Router 7 (`BrowserRouter`) | Real routes for all planned pages; route-level lazy loading for non-home pages. |
| Styling | CSS Modules + design tokens | Zero runtime CSS overhead, scoped component styles, easy theming. |
| Animation | CSS + IntersectionObserver | No GSAP/AOS/Framer Motion weight. |
| Icons | Hand-authored inline SVG | No icon-font or icon-package payload. |
| Imagery | Locally optimised WebP + `<picture>` art direction | Fast LCP, correct crops on mobile. |
| Fonts | Self-hosted Outfit + Manrope variable WOFF2 | Brand continuity, no third-party font requests. |
| 3D / Roof Intelligence | **Deferred to Stage 2**; Three.js/React Three Fiber only inside the future interactive 3D studio route via lazy chunk | Avoids heavy 3D payload on marketing homepage. |
| AI | **None** — no APIs, no models, no generated outputs | Hard requirement. Deterministic logic only. |

**Explicit non-choices:** no Tailwind runtime, no UI kit, no carousel/slider library, no Three.js on the homepage, no backend/server in Stage 1, no analytics or tracking scripts.

---

## 9. Performance & SEO Strategy

### Performance budget (homepage, compressed)

- JS ≤ ~100 KB gzip (React 19 + Router 7 + app code) — **measured ~94.7 KB gzip** (slightly above the original 85 KB planning estimate, without forcing maintainability trade-offs).
- CSS ≤ ~18 KB gzip — **measured ~8.4 KB gzip** for the homepage entry, plus ~1.4 KB for the lazy holding page or ~0.65 KB for 404.
- Hero image ≤ ~280 KB desktop / ≤ ~120 KB mobile (WebP) — **measured 111.8 KB at 1600w desktop / 49.9 KB at 720w mobile**.
- Below-the-fold images lazy-loaded with explicit dimensions and `srcset` (measured full scroll ≈ 735 KB total resource transfer on the local preview).
- Fonts: two WOFF2 variable subsets, preloaded — **29.2 KB + 22.2 KB = 51.4 KB**.

**Techniques**

- Hero photo: `<picture>` with separate 4:5 mobile crop, `fetchpriority="high"`, not lazy; preload in `index.html`.
- All non-hero images: `loading="lazy" decoding="async"`.
- No external CDN requests at runtime; fonts, scripts, images are local.
- Route-level code splitting for FuturePage/NotFound; stage-2 pages will each become lazy route chunks.
- `prefers-reduced-motion` disables reveals and transitions.
- No continuous animations; no video.
- Production build minified with hashed filenames; long-term caching headers recommended at host.

### SEO

- Unique title + meta description, Open Graph/Twitter metadata (absolute placeholder URLs + generated 1200×630 cover), canonical placeholder URL, `theme-color`.
- Semantic landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`), one `h1`, ordered headings.
- Descriptive alt text; decorative SVGs and mock-up internals hidden from the accessibility tree.
- `Organization` JSON-LD in `index.html` using only demo-safe facts (name, description, logo, area served). No fake address, phone, ratings or reviews.
- `robots.txt` + `sitemap.xml` containing only the live homepage in Stage 1.
- `usePageMeta` updates title, description, robots and social titles/descriptions per client route. Planned holding routes and 404 set `noindex, follow`; only the homepage stays indexable.
- Internal links use descriptive text; planned pages are accessible via holding routes (no 404s, no misleading content).
- Placeholder domain `https://skyline-roofing.example` appears in `index.html`, `public/robots.txt`, `public/sitemap.xml` and `src/data/site.ts`; all four must be updated together before launch (documented in README).
- Stage 1 is a client-rendered SPA; per-route metadata only applies after JS runs. Prerender/SSR is a launch consideration for Stage 2+ if inner-page organic search matters.

---

## 10. Responsive Design Strategy

| Breakpoint | Layout behaviour |
| --- | --- |
| ≥ 1200px | 12-col project grid, split hero overlay with bottom info rail, 1.1/0.9 service cards, asymmetric 3-project editorial grid, split Roof Intelligence and About. |
| 1081–1199px | Tighter display scale, same architecture, full desktop nav retained. |
| 768–1080px | Desktop nav collapses to full-screen menu, services/RI/About stack at 1080/900px, hero keeps landscape overlay layout with adjusted crop. |
| 768–1024px | Projects become 2-column with full-width third project and horizontal archive tile; archive returns to vertical at ≤ 767px. |
| ≤ 767px | Single-column flow, mobile 4:5 hero crop with auto height, 4:3 service media, stacked project cards, stacked CTAs ≤ 420px, header height 74px, footer stacks. |
| ≤ 380px | Fluid type lower bounds, reduced horizontal padding, RI stage tag hides ≤ 380px, CTA buttons full-width ≤ 420px. |

QA viewports: 1440, 1280, 1024, 768, 390, 360.

---

## 11. Page Integration Plan (Stage 2 — ✅ built; record in §14)

> **Status update:** all five pages below were implemented in Stage 2. The original integration plan is retained for context; the as-built record, estimator assumptions and QA results are in **§14 Stage 2 Implementation Record**.

1. **Services (`/services`)**: replace `FuturePage` route element with `ServicesPage` (lazy). Reuse `SectionIntro`, `ButtonLink`, `ResponsiveImage`, service detail data. Deep links from homepage cards pass through `/services` with optional hash anchors.
2. **Projects (`/projects`)**: lazy `ProjectsPage` with filterable concept grid (client-side state, no backend). Move project data to shared `src/data/projects.ts`.
3. **About (`/about`)**: lazy `AboutPage` reusing values/process components and photography credits.
4. **Roof Intelligence (`/roof-intelligence`)**: lazy route boundary that loads a separate chunk containing the deterministic assessment form, area geometry helpers, regional pricing tables (USA/CAD/AUD), and a lazily loaded Three.js / React Three Fiber material studio with prebuilt home/commercial models, material/colour switching, orbit/zoom/pan, performance caps and non-WebGL fallback. No AI services, no PDF requirement, on-screen report only, clear “illustrative estimate — not a contractor quote” disclaimer.
5. **Contact (`/contact`)**: lazy page with accessible quote form and clearly marked demo behaviour until a real endpoint is configured.
6. **404 / redirects**: catch-all route retained; host rewrite to `index.html` for SPA fallback documented in README.

Each new page will inherit `SiteLayout`, tokens, metadata hook and existing CTA components. The homepage navigation won’t need restructuring.

---

## 12. Stage 1 Acceptance Checklist

- [x] Only homepage content is implemented as a real page.
- [x] Existing logo lockup/monogram reused unchanged.
- [x] All required sections A–H present and populated with honest demo content.
- [x] All nav/CTA destinations resolve (live homepage, planned-route holding views, or 404).
- [x] No AI, no fake phone/email/address/testimonials/certifications/ratings.
- [x] No Three.js or heavy dependency in homepage bundle.
- [x] Desktop, tablet and mobile QA screenshots reviewed (1440, 1280, 1024, 768, 390, 360, 320).
- [x] Accessibility, keyboard, reduced-motion and performance checks completed (axe: zero WCAG A/AA + best-practice violations on homepage desktop/mobile, open mobile menu, holding page and 404; see `qa-artifacts/qa-report.json`).
- [x] Stop after homepage and request approval before Stage 2.

---

## 13. Stage 1 Implementation Record

- **Built:** `App`, `AppRoutes`, `SiteLayout`, `ScrollToTop`, `Header` (desktop + full-screen mobile menu), `Footer`, `Hero`, `ServicesPreview`, `FeaturedProjects`, `RoofIntelligencePreview`, `AboutPreview`, `ContactCta`, `HomePage`, lazy `FuturePage`, lazy `NotFoundPage`, shared UI and hooks.
- **QA tooling:** `playwright-core` + system Chrome + `axe-core` (dev dependencies only; never shipped). Script and report in `qa-artifacts/` (git-ignored).
- **Verified:** zero console/page errors, failed requests or third-party requests; no horizontal overflow at 320–1440px; no duplicate IDs, heading jumps, missing alt text, broken images, empty links or unrevealed content after scroll; skip link, focus trap, Escape, scroll lock release, route changes, back-to-top and reduced motion all pass.
- **Not built (Stage 2):** `/services`, `/projects`, `/about`, `/roof-intelligence`, `/contact` real pages; 3D studio; estimator logic; contact form/backend. Held behind labelled `FuturePage` routes.
- **Next action:** request explicit user approval of Stage 1 before any Stage 2 work.

---

## 14. Stage 2 Implementation Record

Stage 2 delivered the five remaining routes and retired `FuturePage` + `plannedPages.ts`. The approved homepage, design tokens, typography and imagery pipeline were preserved; all new work reuses the existing CSS-module/UI patterns.

### 14.1 Routes and files delivered

- **`/services`** — `pages/ServicesPage.tsx` + CSS; `data/services.ts` (residential, commercial, five materials, five-step process); shared `PageHero`, `ProcessTimeline`, `PageCta`.
- **`/projects`** — `pages/ProjectsPage.tsx` + CSS; `data/projects.ts` (8 concept studies, property + material filters); native `<dialog>` detail with focus return, result count, empty state and reset. Every card and dialog is labelled **Illustrative concept**; no client names, locations, dates, testimonials or completed-work claims.
- **`/about`** — `pages/AboutPage.tsx` + CSS; `data/about.ts` (philosophy, focus areas, craft principles, customer approach). No invented years, staff, certifications, licences, awards, insurance, reviews or offices.
- **`/contact`** — `pages/ContactPage.tsx` + CSS; `data/contact.ts`. Fully validated demo form (unique error ids, `aria-invalid`/`aria-describedby`, focus to first error, alert summary), local-only success panel with copyable payload, optional RI summary attachment via `lib/riStorage.ts`, and explicit “Demo form — not connected” labelling. No invented phone/email/address.
- **`/roof-intelligence`** — `pages/RoofIntelligencePage.tsx` + CSS (hero, tool mount, principles, CTA) and `components/ri/RoofIntelligenceApp.tsx` (six-step state machine), `RoofStudio.tsx` + CSS, `StudioCanvas.tsx`, `roofTextures.ts`; config in `data/roofIntelligence.ts`; engine in `lib/roofEstimate.ts`.
- **Routing** — `routes.tsx` lazy-loads all five pages + 404; the homepage remains the only eager page. `FuturePage.tsx/.module.css` and `data/plannedPages.ts` were deleted once unreferenced.
- **Homepage copy updates (layout untouched)** — `Footer.tsx` RI callout now says the tool is live; `RoofIntelligencePreview.tsx` status changed from “Coming soon” to “Live tool”, CTA to “Open Roof Intelligence”, pill to “Illustration”, and the static panel’s `aria-label`/caption now state its figures are concept values; `FeaturedProjects.tsx` archive tile now reads “Eight concept studies, one considered index.”
- **SEO** — `index.html` description updated; `public/sitemap.xml` now lists all six routes.

### 14.2 Roof Intelligence — behaviour contract

1. **Welcome:** property type + country selection with dependent defaults; no data leaves the tab.
2. **Property:** country-aware postal validation (US ZIP/ZIP+4, CA `A1A 1A1`, AU 4-digit); ft²/m² toggle with live conversion of entered values; footprint method vs manual roof area; gable/hip/complex shapes, four pitches, four storey bands. The live card shows each geometry factor and explicitly states footprint ≠ roof surface.
3. **Condition:** age (0–100 integer), existing material, five issue checkboxes, optional photos. Photos accept JPG/PNG/WebP ≤ 8 MB, max 6, use `URL.createObjectURL`, show name/size/thumbnail, can be removed, and are revoked on removal/unmount. Copy states they are never uploaded or analysed.
4. **3D studio:** `React.lazy(() => import('./RoofStudio'))` so Three.js is a separate chunk. `StudioCanvas` uses R3F `Canvas` with `frameloop="demand"`, `OrbitControls` (no drei), `GLTFLoader` and three local GLBs. Materials are replaced at runtime with procedural canvas textures (`roofTextures.ts`) keyed by material+colour; architectural mode swaps to clay materials + `EdgesGeometry`; camera API exposes rotate/zoom/reset buttons. A WebGL probe, React error boundary and labelled inline SVG fallback keep the assessment usable if 3D fails.
5. **Scope:** repair/replacement/new; option definitions are property/project aware (e.g. ventilation residential only; removal replacement only; flat membrane commercial only); add-on work is filtered the same way.
6. **Estimate:** formula, line items with per-line basis, assumptions list, range, copy-summary, save-to-sessionStorage and hand-off to `/contact` (which pre-checks the attachment).

### 14.3 Estimator assumptions (all illustrative)

- **Geometry:** `roofSqm = footprintSqm × shapePlanFactor × slopeFactor × overhangFactor`; shape factors gable 1.00 / hip 1.05 / complex 1.14 / flat 1.00; slope factor `1 ÷ cos(atan(rise/12))` (flat = 1); overhang residential 1.08 / commercial 1.03. Manual area is used as entered with no factor multiplication.
- **Base rates (USD per m² of roof surface):** asphalt 32 material / 38 labor; metal 62 / 52; tile 58 / 56; flat 44 / 40; slate 96 / 78.
- **Regional indices:** USA 1.00/1.00; Canada material 1.08 / labor 1.10; Australia 1.12 / 1.16. Fixed planning FX USD→CAD 1.36, USD→AUD 1.52 (no live rates).
- **Labor multipliers:** pitch factors 1.00/1.06/1.14/1.24 for 3:12/6:12/9:12/12:12; storey access 1.00/1.07/1.14/1.22; repair adds a 1.35 premium.
- **Repair scope:** billed area = clamp(15% of roof area, 6 m², 40 m²); adds a mobilization allowance (residential 450 / commercial 650 USD × regional labor). Full-roof removal/underlayment/ventilation are not part of repair.
- **Condition allowance:** 2.5% per selected issue + 3% if age > 20, capped at 15% of material + labor; not applied to new installation.
- **Fixed allowances:** flashing 320/850 USD residential (repair/replacement) and 480/1600 commercial; gutters 280/1250 residential and 520/2400 commercial; removal 14 USD/m² pitched / 12 flat; underlayment 7 / 9 USD/m²; ventilation 5 USD/m²; add-on work uses the fixed prices in `data/roofIntelligence.ts`.
- **Range:** central = rounded total local; low = round10(total × 0.90); high = round10(total × 1.12). All rates are fictional demo values.

### 14.4 QA and fixes during Stage 2

- `qa-artifacts/math.test.mjs` — **55/55** engine assertions (geometry, postal, ten cost terms, condition cap, repair clamps/premium, regions/FX, conversions, summary).
- `qa-artifacts/flow.test.mjs` — **48/48** browser assertions across the full RI → contact → projects flow, including exact estimate cross-checks against the engine, photo validation, clipboard/sessionStorage and the 3D canvas.
- `qa-artifacts/fallback.test.mjs` — **8/8** assertions with Chrome launched with WebGL disabled: labelled 2D fallback renders, no `<canvas>` mounts, material switching still works, and the flow still reaches a valid estimate.
- `qa-artifacts/qa.mjs` — master suite: 7 routes × 5 widths overflow, axe scans, mobile six-step RI walk (+320px estimate check), chunk-isolation and asset checks, then spawns the math/fallback/flow suites; writes `qa-report.json`.
- **Final master result (production build):** all seven routes at 1440/1024/768/390/320px — **0 axe violations, 0 overflow widths, 0 runtime/HTTP errors**; mobile RI walk clean at every step including 320px; `math` 55/55, `fallback` 8/8, `flow` 48/48.
- Bugs caught and fixed by QA:
  1. **Start button no-op** — `goNext` lacked the step-0 branch; added `setStep(1)`.
  2. **Studio grid overlap** — `aspect-ratio` on the stretched desktop stage transferred row height back into width (941px vs the 896px track), sliding it 45px under the side panel. Aspect-ratio is now mobile/tablet-only; desktop uses a 600px min-height and grid stretch.
  3. **About axe `list` violation** — the approach `<ol>` had Reveal `<div>` children; converted to a plain grid `<div>` (the numbered indices remain visible).
  4. **Contact 320px overflow (+19px)** — the aside Reveal wrappers are flex items with `min-width: auto` and the nowrap button labels forced the dark card to 319px; added `min-width: 0` to `.aside > *`/`.asideCard` and allowed full-width action labels to wrap (also applied to RI estimate actions).
  5. **Estimate contrast (axe serious ×3)** — muted breakdown basis text at 42% ink failed 4.5:1; muted rows now use the accessible `--color-ink-muted`/`--color-ink-soft` tokens while keeping hierarchy via weight and the em-dash amount.
  6. **QA harness** — replaced flaky `networkidle`/`load` waits with `domcontentloaded` + retry, one resized context per route, `ERR_ABORTED` image cancellations excluded from failures, reduced-motion mobile context for stable screenshots, and try/catch isolation so one failure cannot abort the report.
- **Chunk isolation verified:** `WebGLRenderer` appears only in `RoofStudio-*.js` (~270 KB gzip); the entry (~94.5 KB gzip) and RI-page (~15.6 KB gzip) chunks do not contain Three.js.

### 14.5 Stage 2 acceptance status

- [x] Five pages built to the blueprint and visual system; homepage unchanged structurally.
- [x] RI six-step flow, deterministic estimator, 3D studio with fallback, local-only photos.
- [x] Contact demo form with validation, local success and RI summary hand-off.
- [x] Projects filtering + accessible detail; all work labelled illustrative.
- [x] No AI, chatbot, upload analysis, external APIs, fake contact details or credentials.
- [x] TypeScript strict build passes; master route scan + `math` 55/55 + `fallback` 8/8 + `flow` 48/48 all green (see `qa-artifacts/qa-report.json`, `qa-fallback.log` and `qa-final2.log`).
- [x] Sitemap, metadata and README updated.
