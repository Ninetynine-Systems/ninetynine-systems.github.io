# ninetynine.systems company website

Static GitHub Pages website for **ninetynine.systems LLC**, an independent software
company. The site presents the company, its product portfolio, its software
studio, contact information, and public website policies.

## Site structure

- `/` — company homepage: the opening logo, then one colour band for each product and the studio
- `/llms.txt` — a short guide to the site for AI agents
- `/products/` — portfolio overview
- `/orvia/` — Orvia product page with real mobile captures
- `/uslides/` — uslides product page with real captures; it holds the links to the app at
  https://uslides.ninetynine.systems/ and to its files for AI agents
- `docs/parked/gatekeeper/` — Gatekeeper public listings parked until release-ready
- `/studio/` — capabilities, process, and working model
- `/company/` — company identity and operating principles
- `/contact/` — direct project contact path
- `/privacy/` and `/terms/` — website notices
- `/orvia/privacy/` and `/orvia/terms/` — Orvia app and hosted-service notices
- `/orvia/delete-account/` — account and associated-data deletion requests through support
- `/orvia/support/` — support, AI-response reporting, and subscription help

The site remains zero-build and GitHub Pages-native. Shared responsibilities are
split across `styles.css`, `app.js`, and semantic HTML files for each route. The homepage
adds `home.css`.

## Design language

The homepage opens with the two halves of the logo sliding together on blue. Each product
then has a full band of its own colour, joined to the band above by a tab with its name.
The headline type is Archivo, the same file the Orvia page uses. Its rules are in `home.css`.

Every other page except `/orvia/` uses one plain, text-first style: a thin grey top bar with lowercase blue links,
small bold headings with a rule under them, a narrow column, ordinary blue links, flat
screenshots with a thin grey border, and one blue button style. There are no dark sections,
cards, shadows, or rounded corners. Each page has `class="plain"` on its body, and the look
lives in the `.plain` rules at the end of `styles.css`. The earlier editorial mockup is kept
at `docs/design/option-3-reference.png` for reference only.

Inter is the typeface everywhere else. It is self-hosted under `assets/fonts/inter/` and
loaded without third-party font requests. The layout is responsive, motion is
subtle, and `prefers-reduced-motion` is respected.

Orvia uses real product screenshots. Planner and Billhead use generated concept
images that are visibly labeled as in-development previews so they are not
presented as shipped interfaces. Gatekeeper captures remain under
`assets/images/gatekeeper/` for when the product is relisted.

## Contact

The working site-wide address is `sazid@ninetynine.systems`. The contact page uses a
direct mail link instead of a form, so the static site does not collect form
submissions.

## Branding

The shared header mark is `assets/brand-mark.svg`. `favicon.svg` uses the same
connected geometry in white on a dark tile; `favicon.ico` contains 16, 32, 48,
64, 128, and 256px versions. Regenerate it on macOS with
`swift scripts/generate-favicon.swift` after editing the favicon SVG. These are
static assets; GitHub Pages does not need Swift. Google Play developer icon
and header exports are kept in `output/google-play/`.

Orvia uses the Coral mark from `branding/orvia-app.svg` in the Orvia Android
repository. Its SVG and ICO favicons, Apple touch icon and 192px and 512px PNGs
are under `orvia/`. The company favicon and header keep the company mark.
`orvia/mark.svg` is the transparent version. Refresh the assets from the
Orvia checkout with the following command.

```bash
python3 scripts/export-orvia-brand.py --website-dir ../ninetyninesystems.github.io
```

For an ICO-only export on macOS, run `swift scripts/generate-favicon.swift orvia`.
Keep visible Orvia text beside decorative logo images. Historical product
screenshots are not edited to simulate branding from a newer app build.

## Validation

Run the local guardrail before deployment:

```bash
node scripts/check-typography.mjs
```

The script checks every public route, shared assets, local typography, legal
identity, working links, honest concept labels, and the absence of inline
placeholder artwork.

## Orvia public documents

The Orvia notices were prepared on 7 October 2026 from the Android/gateway release
records. They cover the current internal test service, the deployed company-hosted
deletion page, and the upcoming response-only reporting app update. The full
conversation email remains a separate optional choice. The deletion page links
to the verified HTTPS/Google sign-in flow and retains support email as an alternative.
No deletion or email occurs merely by opening a page. The source privacy paragraphs
are also copied into Android's bundled current-service notice, with link URLs
preserved. Publish the website update before uploading the matching Android build.

The company report-retention policy is 30 days from receipt with manual cleanup;
provider recovery copies and user email copies have separate retention. Publication
does not establish that the pending release, live deletion execution, inbox cleanup,
or Play declarations have passed live verification. Keep the Android release
checklist and bundled notices in sync when that rollout completes.
