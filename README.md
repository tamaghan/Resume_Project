# tamaghan.com

Personal portfolio website — [www.tamaghan.com](https://www.tamaghan.com)

Built with **Next.js 15**, **React 19**, **TypeScript**, **SCSS**, deployed as a static site on GitHub Pages.

## Project structure

```
src/app/          # Next.js App Router (layout, page, styles)
assets/           # Static files served at runtime (images, fonts, animation, js)
legacy/           # Original HTML/CSS/JS preserved for reference
```

## Local development

```bash
pnpm dev          # Start dev server → http://localhost:3000
```

## Build & preview

```bash
pnpm build        # Compile static export → dist/
pnpm preview      # Serve dist/ locally to preview the production build
```

## Other commands

```bash
pnpm lint         # Run ESLint
pnpm lint:fix     # Auto-fix ESLint issues
pnpm type-check   # TypeScript check without emitting files
pnpm format       # Prettier format (requires prettier installed)
```

## Deploy

The `dist/` folder is the static output. Push it to the `gh-pages` branch (or configure GitHub Actions) to deploy to GitHub Pages. The `assets/CNAME` file sets the custom domain automatically.
