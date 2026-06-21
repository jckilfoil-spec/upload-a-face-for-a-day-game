# RESKIN.md — How to re-theme this game for a new holiday

> **Stable engine, swappable skin.** This is ONE codebase (`upload-a-face-for-a-day-game`) that gets re-painted per holiday. The gameplay, physics, level layouts, audio, and DOM structure NEVER change. A re-skin is a **palette + motif + copy + namespace** pass over a fixed, verified set of files — nothing else.
>
> Lineage: `mothers-day-game` → `fathers-day-game` → this generic engine. Last skin applied: **Father's Day** (heart → ⚓ anchor; "golden-hour denim" palette).

## The mental model (read this first)

- **No image assets, no audio assets.** Every scene is drawn procedurally on canvas; every SFX is a Web Audio oscillator. Per `CLAUDE.md`: *"changing `tokens.css` or the `C` table in `render.ts` is enough to re-skin the entire game."* That is the whole reason a re-skin is a few hours, not a rewrite.
- **There are exactly TWO color sources of truth and they must agree by hand:** `src/styles/tokens.css` (DOM) and the `const C = {...}` table at the top of `src/game/render.ts` (canvas). They are NOT auto-synced — keeping them in lockstep is step 1+2 of every re-skin and the #1 way to ship a half-themed app.
- **Watch for hardcoded color LITERALS in the painters.** The `C` table is not the only place colors live: several painters (`paintMountainSky` sun glow, the hero robe in `player.ts`, the win-screen confetti `PALETTE`, `goalColor()`, plus button-shadow `rgba()` in `app.css`) hardcode hex/rgba that must be swept by hand. Grep `src` for the OLD palette hexes after editing the `C` table (see "The literal sweep" below) — a green build can still render a half-themed title sky. (See the `source-grep-checks-miss-render-bugs` lesson.)
- **The only image files in the repo** are the brand mark + unfurl pair: `public/icon.svg` (source) → `public/icon-180.png` + `public/og-image.png` (generated). Regenerated from the SVG, never hand-edited as PNG.
- **Saved characters are namespaced per skin** via the `fdg.` localStorage prefix so two holiday deploys on `jckilfoil-spec.github.io` don't collide. **Bumping that prefix is mandatory** on every new skin or the new theme inherits the old theme's saved faces.

## The re-skin surface (the ONLY files you touch)

| # | File | What changes |
|---|------|--------------|
| 1 | `src/styles/tokens.css` | Master CSS palette — the `--c-mtn-*`, `--c-primary*`, `--c-secondary-bg`, `--bg-app` gradient, `--shadow-button` |
| 2 | `src/game/render.ts` | The `const C = {...}` table (lines ~22–43) that mirrors tokens.css and drives canvas painters |
| 3 | `public/icon.svg` | Brand mark: sky gradient + sun + mountains + **motif shape** (currently the anchor `<g>`) |
| 4 | `public/icon-180.png`, `public/og-image.png` | **Generated** from icon.svg — never edit by hand |
| 5 | `index.html` | `<title>`, meta description, `theme-color`, og:title/description/image/url |
| 6 | `src/screens/title.ts` | Hook line + "A Game for X" headline |
| 7 | `src/screens/win.ts` | `SHARE_TITLE` / `SHARE_TEXT`, win headline, greeting lines, "fork it for YOUR x" |
| 8 | `src/screens/characterEditor.ts` | Name placeholder, "Custom X message" label, name fallback |
| 9 | `src/screens/characterManager.ts` | "Are you x?", empty-state emoji, "upload a photo of x" |
| 10 | `src/state.ts` | `DEFAULT_MESSAGE`, name fallback `'Dad'`, **the `fdg.` key prefix** |
| ✱ | **The literal sweep** (see below) | `render.ts` sun glow, `player.ts` robe, `confetti.ts` PALETTE, `game.ts` `goalColor()`, `app.css` button-shadow rgba |

**Do NOT touch:** `physics.ts`, `levels.ts`, `game.ts` (except `goalColor`/`goalEmoji`), `input.ts`, `audio/*`, `router.ts`, `main.ts`, `analytics.ts`, any test (except updating a copy-dependent expectation). Those are the engine. The 5 maps (Mountain / Cave / Beach / Car / Sky-Beach) stay as-is — only their COLORS change.

---

## The checklist (ordered, file-by-file)

Run this top to bottom. Each step names the exact symbol so there's no hunting.

### Step 1 — `src/styles/tokens.css` (DOM palette, source of truth)
Edit the `:root` block. Map the chosen holiday palette onto: the **Mountain block** (`--c-mtn-sky-top/-horizon/-sunset/-far-peaks/-near-peaks/-snow/-rock` — the title/menu backdrop everyone sees first); the **UI block** (`--c-primary`, `--c-primary-hover`, `--c-secondary-bg`, `--c-danger` = the motif accent color, `--c-success`); `--bg-app` (keep it `linear-gradient(180deg, <sky-top> 0%, <sky-horizon> 100%)`); and `--shadow-button` (the first-stop `rgba()` should track `--c-primary-hover`).

### Step 2 — `src/game/render.ts` `C` table (canvas palette — MIRROR step 1)
Edit `const C = {...}` (lines ~22–43). **Every `mtn*` value must equal the corresponding `--c-mtn-*`** (render.ts uppercases hex, tokens.css lowercases — same color, fine). Keys: `mtnSkyTop/SkyHorizon/Sunset/Far/Near/Snow/Rock`, plus `cave*` and the `skyHigh/Mid/Pink/cloud*` Sky-Beach set if you're theming those maps too.

### Step 3 — `public/icon.svg` (brand mark + motif)
Update the two `<linearGradient>` stops (`id="sky"` and `id="mtn"`) and the sun `<circle>` fills to the new palette. **Swap the motif `<g>`** — today it's the two-layer anchor (white halo underlay `stroke="#fffef8"` + colored top `stroke="#c75d5d"`). Replace both layers' path data with the new motif; keep the white-halo-underlay pattern so it reads against the mountains; keep the colored stroke = `--c-danger`.

### Step 4 — Regenerate the raster icons
```bash
npm install --no-save sharp && node scripts/generate-icons.mjs
```
Produces `public/icon-180.png` + `public/og-image.png`. `sharp` is intentionally NOT a permanent devDependency — `--no-save` is on purpose.

### Step 5 — `index.html` (head metadata)
`<title>` → "A Game for <HeroNoun>"; `theme-color` → new `--c-primary` hex; `description`, `og:title` (+ motif emoji), `og:description`, `og:image`/`og:url` (only change if the repo slug or deploy URL changes).

### Step 6 — `src/screens/title.ts` (copy)
`title__heart` hook line; `title__main` "A Game for <HeroNoun>"; `source-link-line1` "fork it for YOUR <heroNoun>".

### Step 7 — `src/screens/win.ts` (share + celebration copy)
`SHARE_TITLE` = "Happy <Holiday>! <motif-emoji>"; `SHARE_TEXT`; win headline `` `Happy <Holiday>, ${character.name}!` ``; `source-link-line1`. `SHARE_URL` only if the deploy URL changes.

### Step 8 — `src/screens/characterEditor.ts` (form copy)
Name `placeholder` (~line 293); label "Custom <Holiday> message…" (~312); name fallback `|| '<HeroNoun>'` (~334).

### Step 9 — `src/screens/characterManager.ts` (manager copy)
Header "Are you <heroNoun>?" (~36); empty-state emoji (~70); empty-state sub "Upload a photo of <heroNoun>…" (~72).

### Step 10 — `src/state.ts` (default message + name fallback + **KEY PREFIX**)
`DEFAULT_MESSAGE` (~103); name fallback `|| '<HeroNoun>'` in `addCharacter` (~195); **bump the localStorage prefix (REQUIRED):** `CHARACTERS_KEY`/`SETTINGS_KEY`/`SCHEMA_VERSION_KEY` (~69–71) `'fdg.*'` → a new short slug (`'xmas.*'`, `'diwali.*'`, …). Update the doc comment (lines 4–6) and the boundary note in `CLAUDE.md`. **If you skip a test that asserts the name fallback (`tests/state.test.ts`), update its expectation too.** Skipping the prefix bump means the new skin inherits the old skin's saved faces.

### Step ✱ — The literal sweep (the half-themed-render trap)
After the `C`-table edit, grep `src` for the OLD palette hexes and reconcile every hit. The Father's Day sweep touched:
- `src/game/render.ts` — `paintMountainSky` bottom gradient stop + the sun-glow `rgba()` (the title-screen sun).
- `src/game/player.ts` — `drawRobe` hero robe fills (outer + shading).
- `src/util/confetti.ts` — the win-screen `PALETTE` array.
- `src/game/game.ts` — `goalColor()` `'mountain'` + `default` cases (the progress-bar cap).
- `src/styles/app.css` — `.btn:active` / `.win__share-btn--primary` button-shadow `rgba()` + the `.upload-drop` hover tint.

(Secondary maps — Beach / Car / Cave / Sky-Beach scene painters and enemy accents — keep their own identities; a full per-world seasonal retheme is a roadmap item, made systematic by the theme-config refactor in the appendix.)

---

## The gate (must pass before calling it done)
```bash
npm test          # vitest run — pure physics/state/levels suite must stay green
npm run build     # tsc --noEmit && vite build — clean typecheck + dist/ build
npm run preview   # serve dist/ → smoke the title, character flow, one map, the win screen
```
The vitest suite does NOT exercise canvas (jsdom has no 2d context), so a **manual preview smoke is the only thing that catches a half-themed canvas.** Open it and actually look: title sky + sun, CTA color, one playthrough, win-screen headline + share text + confetti, and the favicon/unfurl (check `<title>` + theme-color in the tab). A green test run can still ship a visibly wrong skin.

## How John triggers it
John says: **"update upload-a-face for &lt;holiday&gt;"** (e.g. "update upload-a-face for Christmas" / "…for July 4th" / "…for Diwali"). Claude then: (1) reads this RESKIN.md + the holiday's row in the preset table below; (2) runs the 10-step checklist + the literal sweep, keeping tokens.css ↔ render.ts `C` in sync; (3) regenerates icons, bumps the localStorage prefix; (4) runs the gate; (5) commits locally (never pushes — deploy is John's explicit call per the GitHub-budget constraint).

## Deploy strategy (cost-aware)
- Default: GitHub Pages via `.github/workflows/pages.yml` (push to `main` → Actions build+deploy). **On a PUBLIC repo this costs $0 — GitHub Actions is free/uncapped for standard runners on public repos.** Vite `base: './'` is relative/portable, so the same `dist/` works on any static host.
- Cheaper-of-mind alternative John already uses for `webbyspin`: `wrangler pages deploy dist --project-name=<name> --branch=main` (Cloudflare Pages, Direct Upload — zero CI). The relative `base` means no config change to move hosts.
- **Stable link = custom domain.** Bake the custom URL into `SHARE_URL` + `og:url` once so future re-skins inherit a permanent link regardless of host.
- **Local-only until an explicit go-word.** Re-skins commit locally; never push/deploy without authorization.

---

## Holiday preset table

| Holiday | When | Hero | Motif | Palette (sky / horizon / sun / far / near / primary / accent) | Sample copy |
|---|---|---|---|---|---|
| **Father's Day** *(current)* | 3rd Sun Jun | Dad | ⚓ anchor | `#5e93b5 / #f8dca6 / #ee9542 / #8aa6c4 / #3f5f80 / #e0883c / #c75d5d` | "Dad… I have to tell you something." → "Happy Father's Day, {Name}!" |
| **Mother's Day** | 2nd Sun May | Mom | 💐 / 🌷 (or ❤) | `#6a8caf / #ffe1ec / #ff9eb5 / #9db4d4 / #4f6f97 / #e8769a / #d65a7e` | "Mom… I have to tell you something." → "Happy Mother's Day, {Name}!" |
| **Valentine's Day** | Feb 14 | you | ❤️ heart *(engine's original)* | `#b23a6f / #ffd9e6 / #ff6f91 / #d46a9f / #7a2950 / #e23e6d / #d61f4f` | "I have to tell you something…" → "Happy Valentine's Day, {Name}!" |
| **Christmas** | Dec 25 | you | 🎄 tree (or 🎁) | `#1d3b53 / #f3e2c7 / #f2c14e / #5b7a9c / #2e4a40 / #c0392b / #2e7d4f` | "I made you something for Christmas…" → "Merry Christmas, {Name}!" |
| **Hanukkah** | Nov–Dec | you | 🕎 9-branch menorah | `#14365c / #cfe3f5 / #e8c25a / #5a7fae / #1b2e52 / #2f6fb0 / #e8c25a` | "Happy Hanukkah — I made you a thing…" → "Happy Hanukkah, {Name}!" |
| **Diwali** | Oct–Nov | you | 🪔 diya lamp | `#2a1248 / #ff9d3c / #ffd24a / #7a4caf / #3d1f5c / #e23e2e / #ffb000` | "Happy Diwali — I built you something…" → "Happy Diwali, {Name}!" |
| **Holi** | March | you | 🌈 color burst (gulal) | `#4db6e2 / #ffd6e8 / #ffd54a / #8e7cc3 / #d6457f / #2bb673 / #ff5fa2` | "Happy Holi — colors incoming…" → "Happy Holi, {Name}!" |
| **Lunar New Year** | late Jan–Feb | you | 🏮 red lantern (or zodiac animal) | `#7a0d10 / #ffd98a / #ffcf33 / #b3282d / #5c0a0c / #d4af37 / #e8412e` | "Happy New Year — I made you something…" → "Happy Lunar New Year, {Name}!" |
| **Eid al-Fitr** | end of Ramadan | you | 🌙 crescent + star *(aniconic)* | `#0f3d3e / #cfeae0 / #e9c46a / #2a7f7a / #103b3a / #1f8a70 / #e9c46a` | "Eid Mubarak — I made you something…" → "Eid Mubarak, {Name}!" |
| **Independence Day** | Jul 4 (US) | you | 🎆 firework (or ⭐) | `#0a2752 / #f2e9da / #f4d35e / #3a5a8c / #14254a / #c0392b / #2b5fb0` | "Happy 4th — I made you something…" → "Happy 4th of July, {Name}!" |
| **Halloween** | Oct 31 | you | 🎃 friendly jack-o'-lantern | `#2a1a3e / #ff8c42 / #ffb347 / #5c4a7a / #1c1230 / #e8731f / #7a3fb0` | "Trick or treat — I made you something…" → "Happy Halloween, {Name}!" |
| **Thanksgiving** | 4th Thu Nov | you | 🍂 maple leaf (or 🦃) | `#8a4b2a / #f0d9a8 / #e8a23d / #b5783f / #5e3a22 / #c8642a / #a3431f` | "I'm thankful for you…" → "Happy Thanksgiving, {Name}!" |
| **Easter** | Mar–Apr | you | 🥚 decorated egg (or 🐰) | `#8fc0e8 / #fef3d9 / #fbe48a / #b5d6b0 / #6fa86a / #f29ec4 / #8ad0a8` | "Happy Easter — I made you something…" → "Happy Easter, {Name}!" |
| **St. Patrick's Day** | Mar 17 | you | 🍀 three-leaf shamrock | `#2e7d4f / #e8f0c8 / #f2d34a / #4a9d6a / #1c5236 / #1f8a4c / #e6b422` | "Top o' the morning…" → "Happy St. Patrick's Day, {Name}!" |

### Cultural-sensitivity notes (read before shipping any holiday)
- **Christmas** — Keep it secular-commercial (tree/gift/snow); avoid nativity imagery unless explicitly wanted, so it reads as warm-family, not a faith statement.
- **Hanukkah** — Use the **nine-branch** Hanukkiah, NOT the seven-branch Temple menorah. Blue/white/gold is conventional. Don't mash up with Christmas ("Chrismukkah" reads dismissive). Greeting: "Happy Hanukkah."
- **Diwali** — Lead with **light** (diya, marigold, rangoli), not deities. Never use a religious figure (Lakshmi/Ganesha) as a game motif. Skip firecracker emphasis (environmental/safety sensitivity). "Happy Diwali" is safe.
- **Holi** — This is the one holiday where a **multi-color** palette is the point — lean in. Frame as playful color/spring. Has religious roots; don't reduce to "a paint party" or depict deities. "Happy Holi" is safe.
- **Lunar New Year** — Say **"Lunar New Year"** (inclusive of Vietnamese Tết & Korean Seollal), not just "Chinese New Year." Red + gold is auspicious. **Avoid the number 4** (death homophone) and white/black as primary (mourning). Use the correct year's zodiac animal.
- **Eid al-Fitr** — Greeting "Eid Mubarak." Keep the motif **aniconic** (crescent, lantern, geometry); NEVER depict the Prophet or use mosque imagery as a prop. The user's own family photo as hero is fine. Avoid pig/alcohol-adjacent imagery anywhere.
- **Independence Day** — Fireworks/stars/picnic register, not military/political iconography. (Canada Day variant: red/white + 🍁.)
- **Halloween** — **Cute-spooky, not gore/horror** — the audience is children. Friendly pumpkin, soft purple. The Cave map's warm-dark palette is a natural fit.
- **Thanksgiving** — Lead with **gratitude + harvest/autumn** (leaves, warm tones), NOT Pilgrim/colonial imagery (contested for many Indigenous people). "Thankful for you" fits the gift spirit and sidesteps the baggage.
- **Easter** — Secular spring register (eggs, bunny, pastels); avoid religious imagery unless wanted.
- **St. Patrick's Day** — **Three-leaf** shamrock (Ireland), not four-leaf (generic luck). Avoid drunk-leprechaun stereotypes.
- **Mother's/Father's Day** — Keep the "or anyone you love" inclusivity (not every kid has a present parent — the existing empty-state line already does this). Dates vary by country (UK Mothering Sunday = March).

---

## Appendix — config-driven theme system (the upgrade)

*Today a re-skin is a 10-step manual pass + a literal sweep. The roadmap's keystone refactor collapses that into "add one config file." Design:*

Create `src/themes/<holiday>.ts`, one per holiday, each exporting a single typed object:

```ts
// src/themes/types.ts
export interface Theme {
  slug: string;                       // localStorage prefix, e.g. 'xmas'
  holiday: string;                    // 'Christmas'
  heroNoun: string;                   // 'you' / 'Mom' / 'Grandma'
  palette: {
    mtn: { skyTop; skyHorizon; sunset; far; near; snow; rock };
    cave: { deep; wall; stalactite; crystal; crystalHi; torch; moss };
    skyBeach: { high; mid; pink; cloudWhite; cloudShadow };
    ui: { primary; primaryHover; secondaryBg; secondaryText; danger; success };
    bgApp: string;
  };
  motif: { emoji: string; svgInner: string; accent: string };  // svgInner = the <g> path data
  copy: { titleHook; titleMain; winHeadline; defaultMessage; shareTitle; shareText; msgLabel; areYouX; emptySub; sourceLine };
}
```

**Three wiring points:** (1) a `src/themes/apply.ts` sets the `--c-*` / `--bg-app` / `--shadow-button` custom properties on `document.documentElement` at boot (one call from `main.ts`), and `render.ts`'s `C` table **imports the same `palette` object** — collapsing the two sources of truth into one and **eliminating the hand-sync rule + the literal sweep entirely** (the biggest win). (2) The copy sites import `activeTheme.copy.*` / `.heroNoun`; `state.ts` derives its keys from `activeTheme.slug`. (3) `scripts/generate-icons.mjs` templates `icon.svg` from `palette` + `motif.svgInner`. A `src/themes/active.ts` (or a `VITE_THEME` env var) selects which holiday builds. **Refactor size: M–L (one focused evening).** Touches tokens.css (colors removed), render.ts (`C` becomes a re-export), main.ts (one `applyTheme()` call), the 5 copy files, state.ts, the icon script. **Does not touch** physics/levels/game/audio. After it lands, a re-skin = author one `themes/<holiday>.ts` + run the icon script + pass the gate; this RESKIN.md becomes the fallback spec.
