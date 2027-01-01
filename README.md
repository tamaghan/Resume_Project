# tamaghan.com

Personal portfolio website — [www.tamaghan.com](https://www.tamaghan.com)

Built with **Next.js 15**, **React 19**, **TypeScript**, **SCSS**, deployed as a static site on GitHub Pages.

## Project structure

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
assets/           # Static files served at runtime (images, fonts, animation, js)
legacy/           # Original HTML/CSS/JS preserved for reference
```

## Local development

```bash
pnpm start        # Start dev server → http://localhost:3000
```

## Build & preview

```bash
pnpm build        # Compile static export → dist/
pnpm start:prod   # Serve dist/ locally to preview the production build
```

## Other commands

```bash
pnpm lint         # Run ESLint
pnpm lint:fix     # Auto-fix ESLint issues
pnpm type-check   # TypeScript check without emitting files
pnpm format       # Prettier format (requires prettier installed)
```

## Deploy

Every push to `master` is built and published to GitHub Pages by `.github/workflows/deploy.yml`. The `assets/CNAME` file sets the custom domain automatically.
