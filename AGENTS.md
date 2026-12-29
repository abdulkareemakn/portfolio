# Portfolio — Abdul Kareem

## Stack

- **Framework:** Astro (static site)
- **Fonts:** Allo (site sans, via the `allo-font` npm package), Domine (serif, Fontsource variable package), Geist Mono (Fontsource variable package), Noto Nastaliq Urdu (Fontsource, Arabic name)
- **Base font-size:** 16px (`html { font-size: 16px }`)
- **Layout:** Centered max-width (56rem), sidebar + content flex row on desktop

## Layout structure

```
body (centered, max-width: 56rem, padding: 2rem 1.5rem 6rem 0)
  main.page (flex row, gap: 0 on desktop)
    aside.sidebar (150px, sticky, top: 2rem)
    div.content (flex: 1, padding-left: 1.5rem)
      <slot />
```

Sidebar is a child of `<main>`, not a sibling. Logo is on the left, nav below it.

## Logo

`src/components/Logo.astro` — custom "A" letter mark SVG (abstract monogram).

- Uses `fill="currentColor"`
- Link wrapping it is `color: #000` in light mode, `color: #fff` in dark mode

## Sidebar

- Logo link: `margin-bottom: 2rem`, color inherits black/white by theme
- Nav: Geist Sans, `1.125rem`, `gap: 0.5rem`, link `opacity: 0.65`
- Hover: `opacity: 1`, `color: var(--accent)`

## Typography

| Element     | Font           | Weight | Size                       | Color         |
| ----------- | -------------- | ------ | -------------------------- | ------------- |
| Headline    | Geist Serif    | 700    | `clamp(2rem, 5vw, 2.5rem)` | `var(--text)` |
| Tagline     | inherit (body) | —      | `1.05rem`                  | `var(--text)` |
| Status text | inherit        | —      | `0.9rem`                   | `var(--text)` |
| Bio         | inherit        | —      | `0.95rem`                  | `var(--text)` |
| Nav links   | Geist Sans     | —      | `1.125rem`                 | `var(--text)` |

## Colors

Monokai Pro — Light (Filter Sun) foregrounds on a plain white background by
default, Dark (Filter Spectrum) when the system prefers dark.

```css
/* Light — Monokai Pro Light (Filter Sun) foregrounds, white background */
--bg: #ffffff;
--text: #2c232e;
--muted: #6b6266;
--accent: #b83a62;
--accent-text: #f8efe7;
--border: #ded5d0;
```

Dark (`prefers-color-scheme: dark`):

```css
--bg: #1b1b1a;
--text: #f7f1ff;
--muted: #bab6c0;
--accent: #fc618d;
--accent-text: #222222;
--border: #363537;
```

Dark mode follows the system preference until Ctrl/Cmd+B toggles it; the choice
is stored in `localStorage` and applied via `data-theme` on `<html>` before
first paint. `--gh-level-1..4` is the contribution-graph ramp, built on Monokai
green. Page hotkeys (h, p, k, b, c, and t for the theme) live in
`src/components/Topbar.astro`; the topbar also has a theme toggle button.

## Status block

Avatar (3rem circle, `background: var(--border)`) + inline status text (no list bullets). Uses `flex-start` alignment.

## Personality pieces

- `LinkPreviews.astro` (in the layout) shows a hover card on any link whose href
  is in `src/data/previews.ts`. Opt out with `data-no-preview` on an ancestor.
- `GitHubActivity.astro` renders at build time and refreshes in the browser.
- `Cat.astro` lives on the top bar, `Umpire.astro` on the 404. Both are drawn from
  character grids by `PixelSprite.astro` and hold still under reduced motion.
- `scripts/og.mjs` generates `public/og-image.png`. Run `pnpm og` after editing,
  then bump `?v=` on `ogImageUrl` in the layout.

## Development

```sh
astro dev --background   # start dev server in background
astro dev stop           # stop it
pnpm run build           # verify build succeeds
pnpm fmt                 # format everything with oxfmt
pnpm fmt:check           # check formatting without writing
```

Formatting is handled by [oxfmt](https://oxc.rs/docs/guide/usage/formatter) (`.oxfmtrc.json`): 80 columns, Tailwind class sorting via `src/styles/global.css`, and Astro support through `@astrojs/compiler-rs`. `.agents/` is excluded.

## Inspired by

https://hecker.vc — layout structure (sidebar inside main, 150px sidebar, centered max-width).
