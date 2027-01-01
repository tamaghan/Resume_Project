# CLAUDE.md — Project Instructions

## Project Overview
Personal portfolio website for Tamaghan Maurya, a Software Engineer at Goldman Sachs.
Live at: **www.tamaghan.com** (GitHub Pages, static export).

## Stack
- **Framework:** Next.js 15 (App Router, `output: export`)
- **Language:** TypeScript 5 — strict mode, no `any` without explicit comment
- **Styling:** SCSS modules + global `src/app/globals.scss`
- **Animation:** Framer Motion (scroll/layout), `three` + `@react-three/fiber` (3D)
- **Icons:** `developer-icons` for tech stack, `react-icons` for social/UI
- **Themes:** `next-themes` with `attribute="class"` — `html.dark` for dark mode
- **Package manager:** `pnpm` — always use `pnpm`, never `npm` or `yarn`

## Directory Structure
```
src/
  app/              Next.js App Router (layout, page, globals.scss)
  components/       One folder per section (hero/, about/, education/, skills/, experience/,
                    projects/, certifications/, contact/), plus nav/, gallery/ (the hidden
                    rooms), backdrop/ (the moving colours) and ui/ (pieces sections share)
  data/             All text, links and photo lists (resume.ts, gallery.ts, socials.ts)
  lib/              Hooks and helpers without markup (scroll progress, page layout, device)
  styles/           SCSS mixins
scripts/            One-off generators, run by hand
assets/             Static files served at runtime (images, fonts, animation)
legacy/             Old HTML/CSS/JS preserved for reference — do not modify
```
`public/` is a symlink to `assets/` — Next.js uses it transparently.

## Code Style

### General
- **No comments** unless the WHY is non-obvious (hidden constraint, workaround, subtle invariant)
- **No docstrings** — well-named identifiers are self-documenting
- **No `any`** — use proper types or `unknown` + type guard
- **No half-finished code** — if a feature isn't ready, leave a `// TODO:` with a reason, not dead code
- Prefer explicit over implicit; avoid "clever" one-liners that hurt readability

### TypeScript
- All refs must be strongly typed: `useRef<HTMLDivElement>(null)`, `useRef<THREE.Group>(null)` 
- Use `type` for unions/aliases, `interface` for object shapes
- Avoid deprecated React 19 patterns (no `defaultProps`, no string refs)

### React / Next.js
- Every component that uses hooks, browser APIs, or Three.js **must** start with `"use client"`
- Dynamic imports for Three.js/R3F: `dynamic(() => import(...), { ssr: false })`
- Prefer `useRef` over `useState` for animation values that don't need to trigger renders
- Bridge Framer Motion `MotionValue` into R3F via `scrollYProgress.on("change", v => ref.current = v)` — never useState

### SCSS
- Global variables live in `globals.scss` as CSS custom properties (`:root { --red: ... }`)
- Responsive mixins: `@include phone`, `@include tablet_potrait`, `@include tablet_landscape`, `@include laptop`, `@include desktop`
- Dark mode: add `.dark` class selectors under the relevant block — `next-themes` sets `html.dark` automatically
- Use `min-height: fit-content` for sections, never fixed `height` (content overflows)
- Image URLs inside SCSS must use absolute paths from public root: `url("/images/foo.svg")`

### Assets
- All static files live in `assets/` (served as `/filename` at runtime)
- Images: `assets/images/` — profile photo is `me.jpg`
- Fonts: `assets/fonts/` (local fonts: Bigilla, Brown Sugar, DEVIS)
- Animations (Lottie): `assets/animation/`
- Documents: `assets/documents/`

## Package Conventions
- All dependency versions are **pinned** (no `^` or `~`) — get exact installed version before adding
- Install command: `pnpm add <pkg> --config.ignore-scripts=true`
- After installing, update the version in `package.json` to remove any `^` that pnpm adds

## Scripts
| Command | Purpose |
|---|---|
| `pnpm start` | Dev server (Turbopack, fresh, no cache) |
| `pnpm build` | Build → `dist/` |
| `pnpm start:prod` | Serve `dist/` statically |
| `pnpm clean` | Remove `.next/` and `dist/` |
| `pnpm pack` | Used by CI/GitHub Pages |
| `pnpm type-check` | TypeScript check without emitting |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier |

## Content Reference (legacy/index.html)
The legacy file is the source of truth for all resume content. Sections:
- **Experience:** 7 roles from IT Student Assistant (2018) → Goldman Sachs (2022–present)
- **Projects:** 8 projects from AMSAR (NASA) to VisionAssist (UBHacking 1st place)
- **Skills:** Languages, OS, Software, Web Frameworks, Others
- **Certifications:** 6 certs from Coding Ninjas + Udemy + UB degree
- **Education:** UB CS (2017–2021), British Public School Chandigarh (2014–2017)

## Important Constraints
1. **`output: export`** — no server-side features: no API routes, no `getServerSideProps`, no `next/headers`
2. **`images: { unoptimized: true }`** — use plain `<img>` tags, not `<next/image>` (to avoid optimizer requirement)
3. **No jQuery** — all DOM interaction is via React event handlers or refs
4. **No AOS** — scroll animations use Framer Motion; 3D animations use R3F `useFrame`
5. **Skrollr** is still loaded via `<Script src="/js/skrollr.js">` for the remaining parallax attrs; leave it until the full Framer Motion migration in phase 2
6. **Font Awesome** kit (`b6d5ddd578`) is still used for non-social icons (section icons, link buttons) — leave it for now
