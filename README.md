# Genesis portfolio

An ASCII-mode portfolio for **Genesis**, a developer building desktop tools and software under the Quadton name.

The site opens on a full-screen intro gate with a live character-grid "GENESIS" wordmark drawn on canvas. Click anywhere or press Enter to enter. The main page is a single editorial page for three shipped projects: **Quadton Doctor**, **Quadton Nexora** and **Quadton Nova**.

![Genesis portfolio banner](docs/banner.svg)

## Live

- Vercel: https://genesis-portfolio-genesis26s-projects.vercel.app
- Repo: https://github.com/quadton/genesis-portfolio

## Palette (60 / 30 / 10)

| Share | Token | Value | Role |
| --- | --- | --- | --- |
| 60% | Ink violet | `#17151F` | Page ground, plates, terminal |
| 30% | Mint mist | `#BFE8D2` | Type, headings, and the toolchain paper band |
| 10% | Hot pink | `#FF2E88` | Enter button, cursor, hover and focus states |

Small detail colours only: blue `#7CC4FF`, yellow `#FFD866`, green `#7DF2A8` (status dots, terminal output, ASCII diagram bars). All text pairs pass 4.5:1 contrast; hot pink is used for text only on the ink ground.

## Type

- Display: Martian Mono Variable (wide, geometric mono) with negative tracking on large sizes.
- Body: JetBrains Mono Variable, 16px base, loose leading, line length under 80 characters.
- Both self-hosted through Fontsource, so the site has no runtime font requests to third parties.

## Motion

- Canvas wordmark and hero glyph field react to the pointer with per-cell springs.
- One orchestrated entrance when the intro opens; hover and focus states move; nothing is scroll-jacked.
- `prefers-reduced-motion` swaps springs for short cross-fades and stops the cursor blink and canvas loops.
- `prefers-reduced-transparency` makes the header and terminal solid.
- `prefers-contrast: more` strengthens borders and secondary text.

## Run it

Needs Node 20 or newer.

```bash
npm install
npm run dev       # local dev server
npm run build     # typecheck + static build into dist/
npm run preview   # serve the built site
```

## Deploy

The output is a static `dist/` folder. On Vercel: framework preset **Vite**, build command `npm run build`, output directory `dist`. No backend, no environment variables.

## Edit content

Everything a reader sees lives in `src/content.ts`:

- `PROJECTS`: the three project plates, their copy, stack and ASCII diagrams.
- `TOOLS`: the toolchain rows.
- `LINKS`: GitHub profile and Quadton org.
- `EMAIL`: currently the placeholder `your-email@example.com`. Replace it with the real address; the mail link on the site and the `mailto:` href both use this value.

## Structure

```
index.html
src/
  App.tsx                  intro gate state, entrance, sections
  content.ts               projects, tools, links, email placeholder
  styles.css               tokens, layout, responsive, preference media queries
  main.tsx                 entry, fonts
  components/
    Intro.tsx              full-screen gate
    Wordmark.tsx           canvas text-to-ASCII GENESIS with pointer springs
    GlyphField.tsx         reactive character field behind the hero
    ProjectPlate.tsx       ASCII-framed project block
public/favicon.svg
docs/                      README banner (SVG)
```

## Checks done

- 360px and 390px mobile widths: no horizontal scroll, touch targets at least 44px.
- Keyboard: Enter and Space open the gate, focus moves to the main content, focus rings are visible (2px hot pink, ink on the mint band).
- Click-to-enter transition, reduced motion, reduced transparency and high contrast were exercised in Chromium.
- axe-core (WCAG 2.1 A/AA + best practice): 0 violations on the intro and on the main page.
- Mobile-emulated load on the built site: LCP 1.5s, CLS 0.07, TBT 0, 8 requests.

## License

MIT, see [LICENSE](LICENSE).
