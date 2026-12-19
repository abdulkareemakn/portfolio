import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-07-09",
    compatibilityFlags: ["global_fetch_strictly_public"],
    entrypoint: "./src/worker.ts",
    assets: {
      notFoundHandling: "404-page",
    },
    env: {
      ASSETS: bindings.assets(),
      SPOTIFY_CLIENT_ID: bindings.secret(),
      SPOTIFY_CLIENT_SECRET: bindings.secret(),
      SPOTIFY_REFRESH_TOKEN: bindings.secret(),
    },
  },
});
