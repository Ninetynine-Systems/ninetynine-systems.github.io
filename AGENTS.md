# Agent notes — ninetynine.systems website

Static GitHub Pages site with semantic HTML per route. Every page has one look, the one of the
homepage, and it lives in `styles.css`: a coloured opening that the header shares, then full
bands of colour. Each band has a tab with its name that rises into the band above.

- `on-blue`, `on-yellow`, `on-wine`, `on-ink`, `on-white`, `on-mist` and `on-cream` set the
  colours of a body or a band. uslides is yellow, Orvia is wine, the company is blue.
- Start a new page from `studio/index.html`, or from `terms/index.html` for long text. Set
  `theme-color` to the colour of the opening. Give two neighbouring bands different colours
  and put every second tab on the right with `band--right`.
- `home.css` holds only the homepage's opening. The `/orvia/` landing page keeps its own body
  design (`orvia/landing.css`) under the shared header and footer. Its `--o-header` is the
  header's height, so change both together.

When a product, its state or a page changes, update `llms.txt` too: it is the site's guide for
AI agents. Run `node scripts/check-typography.mjs` before claiming a change is ready.

A product's name always links to its page on this site (`/products/uslides/`, `/orvia/`). Do
not use `/uslides/` for a page: that address redirects to the app. Links that
open a product app itself (for example `https://uslides.ninetynine.systems/`) carry
`target="_blank" rel="noopener"` so the app opens in a new tab.

## Gatekeeper temporarily unlisted

Gatekeeper is **parked until release-ready**. Do not re-add it to the homepage,
`/products/`, or footer Product links unless explicitly asked to restore it.

- Parked copy and restore checklist: `docs/parked/gatekeeper/`
- Product images remain at `assets/images/gatekeeper/`
- Public product page `/gatekeeper/` is removed while parked; restore from
  `docs/parked/gatekeeper/product-page.html`
