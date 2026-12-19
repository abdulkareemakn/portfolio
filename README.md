# Portfolio — abdulkareem.me

Personal portfolio and resume site for Abdul Kareem. Built with Astro as a
static site, styled with Tailwind CSS v4 over a small token layer, and deployed
to Cloudflare Workers.

## Pages

| Route       | Description                                 |
| :---------- | :------------------------------------------ |
| `/`         | Intro and GitHub contributions              |
| `/projects` | Selected projects                           |
| `/kit`      | Directory of daily-use software and tools   |
| `/resume`   | Print-ready resume (Print / Save as PDF)    |
| `/connect`  | Link grid to profiles across platforms      |
| `/404`      | Custom 404 page served by the assets router |

## Stack

- **Framework:** Astro
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite`
- **Fonts:** Geist Sans, Geist Mono, Geist Serif, Noto Nastaliq Urdu
- **Icons:** SimpleIcons and RuneIcons
- **Deployment:** Cloudflare Workers

## Getting started

Requires Node.js >= 22.12 and pnpm.

```sh
pnpm install   # install dependencies
pnpm dev       # local dev server at localhost:4321
pnpm build     # output static site to ./dist/
pnpm preview   # preview the production build locally
```

## Deploy

```sh
pnpm run deploy   # astro build + cf deploy
```

`cf deploy` preserves the Worker's existing secret bindings. The Worker is
defined in `cloudflare.config.ts`; `wrangler.config.ts` only supplies build
settings to the Wrangler bundler that `cf` delegates to for this project.

## Design system

Tailwind CSS v4 is wired in through `@tailwindcss/vite`. Pages and components
are styled with utility classes; `src/styles/global.css` is only the Tailwind
entry point plus the shared design tokens.

- The palette and fonts are plain CSS variables in `:root`, exposed to Tailwind
  through `@theme inline` as `bg-bg`, `text-text`, `text-muted`, `bg-accent`,
  `text-accent-text`, `border-border`, and the `gh-*` contribution ramp.
- Light and dark resolve through `color-scheme` plus `light-dark()`.
  `data-theme="dark"` on `<html>` pins the palette; Ctrl/Cmd+B toggles it and
  the choice is stored in `localStorage`.
- Base font size is `16px`.

# Spotify listening widget

The homepage widget calls `/api/spotify` on the existing Cloudflare Worker. It
shows the active track when Spotify reports one, otherwise the most recently
played track. The Worker needs these encrypted secrets configured in the
Cloudflare dashboard or with your `cf` workflow:

- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_REFRESH_TOKEN`

Create a Spotify app and authorize your account with the
`user-read-currently-playing` and `user-read-recently-played` scopes. Exchange
the authorization code for a refresh token, then store the three values as
Worker secrets, for example:

```sh
pnpm exec cf workers secrets update SPOTIFY_CLIENT_ID --worker portfolio
pnpm exec cf workers secrets update SPOTIFY_CLIENT_SECRET --worker portfolio
pnpm exec cf workers secrets update SPOTIFY_REFRESH_TOKEN --worker portfolio
```

Add the secrets before running `pnpm run deploy`; the deploy inherits them from
the previous Worker version. The refresh token is only used server-side; it is
never sent to the browser. Without these secrets the widget displays an
unavailable state.

Spotify requires the app owner's account to have an active Premium subscription
for these player endpoints. If Spotify returns a 403 subscription error, the
widget stays unavailable until the subscription is active; status changes can
take a few hours to propagate through Spotify's API.
