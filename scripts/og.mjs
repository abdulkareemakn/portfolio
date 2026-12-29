// Renders public/og-image.png with the site's own fonts and palette.
// Needs Chromium; point CHROMIUM at the binary if it is not on the PATH.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const font = (path) =>
  `url(data:font/woff2;base64,${readFileSync(new URL(`node_modules/${path}`, root)).toString("base64")})`;

// A chess knight in contribution squares. "." is an empty day, 1-4 the ramp.
const KNIGHT = [
  "................",
  ".......4.3......",
  "......44443.....",
  ".....34444432...",
  "....44.4444432..",
  "...444444444432.",
  "..4444444444432.",
  "..344442.444443.",
  "...222...344443.",
  ".......3444442..",
  "......3444443...",
  ".....34444432...",
  ".....44444432...",
  "....3444444432..",
  "...444444444443.",
  "...333333333332.",
  "................",
];
const CELL = 20;
const STEP = 24;
const ramp = ["#2b2a2c", "#3d5a45", "#4f7a58", "#63a06f", "#7bd88f"];
const squares = KNIGHT.flatMap((row, y) =>
  [...row].map(
    (level, x) =>
      `<rect x="${x * STEP}" y="${y * STEP}" width="${CELL}" height="${CELL}" rx="4" fill="${ramp[Number(level) || 0]}"/>`,
  ),
).join("");
const width = KNIGHT[0].length * STEP - (STEP - CELL);
const height = KNIGHT.length * STEP - (STEP - CELL);

const html = `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face { font-family: Allo; font-weight: 100 900; src: ${font("allo-font/fonts/webfonts/AlloVariable.woff2")}; }
  @font-face { font-family: Domine; font-weight: 400 700; src: ${font("@fontsource-variable/domine/files/domine-latin-wght-normal.woff2")}; }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; padding: 0 72px; display: flex; align-items: center; justify-content: space-between; overflow: hidden; background: #1b1b1a; color: #f7f1ff; }
  h1 { font: 700 90px/1.1 Domine; letter-spacing: -0.025em; white-space: nowrap; }
  .role { margin-top: 12px; font: 500 38px/1.3 Allo; }
  .site { margin-top: 36px; font: 500 32px/1.3 Allo; color: #7bd88f; }
</style>
<div>
  <h1>Abdul Kareem</h1>
  <p class="role">Software Engineer</p>
  <p class="site">abdulkareem.me</p>
</div>
<svg width="${width}" height="${height}">${squares}</svg>
`;

const cache = new URL("node_modules/.cache/", root);
mkdirSync(cache, { recursive: true });
const page = new URL("og.html", cache);
writeFileSync(page, html);

const output = fileURLToPath(new URL("public/og-image.png", root));
execFileSync(
  process.env.CHROMIUM ?? "chromium",
  [
    "--headless",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1200,630",
    `--screenshot=${output}`,
    page.href,
  ],
  { stdio: "inherit", timeout: 60_000 },
);
