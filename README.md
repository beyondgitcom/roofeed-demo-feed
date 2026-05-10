# Demo Feed

A self-contained scaffold for generating fictional RSS feeds used in App Store / Play Store screenshots. None of the outlets, authors, or articles here are real — they exist solely to populate Roofeed with safe, reviewable content for marketing assets.

## What's here

- `articles.json` — the single source of truth: outlets, items, image paths.
- `build.js` — dependency-free Node script that emits one RSS 2.0 file per outlet into `feeds/`.
- `feeds/` — generated XML, ready to host on any static origin.
- `images/` — drop image files here matching the paths referenced in `articles.json`.
- `LICENSES.md` — track the source and license of every image you add.

## Generate the feeds

```bash
node build.js
# or with a custom hosting URL:
DEMO_FEED_BASE_URL=https://beyondgitcom.github.io/roofeed-demo-feed node build.js
```

The `baseUrl` in `articles.json` is overridden by the `DEMO_FEED_BASE_URL` env var. Whatever you set must be the public origin where `feeds/*.xml` and `images/*` will actually be served — RSS readers fetch image URLs as written.

## Hosting options

- **GitHub Pages** — this repo is intended to be published as `beyondgitcom/roofeed-demo-feed` from the `main` branch root. Point Roofeed at `https://beyondgitcom.github.io/roofeed-demo-feed/feeds/orbit.xml`.
- **Vercel / Netlify static** — drop the folder in, no build step.
- **Plain S3 / R2 bucket** — works fine, just set the right MIME types (`application/rss+xml`, `image/jpeg`).

## Adding images

Each item in `articles.json` references an `images/<slug>.jpg` path. Fill those slots from a license-clean source:

1. **Pexels or Unsplash** (preferred): commercial use OK, no attribution required. Avoid photos with identifiable people, brand logos, or readable signage.
2. **AI-generated** (Flux / DALL-E / paid Midjourney): fine for headlines that need a specific scene. Don't prompt for real people, brand logos, or copyrighted characters.
3. **Wikimedia Commons / NASA / USGS**: free, but attribution requirements vary per file.

Record every source in `LICENSES.md` as you add it.

## Outlets

| Slug | Name | Theme |
| --- | --- | --- |
| `orbit` | The Daily Orbit | Space, astronomy |
| `fieldnotes` | Field Notes Weekly | Outdoors, nature |
| `stackline` | Stackline | Software engineering |
| `bramble` | Bramble & Crust | Home cooking, baking |
| `quiethours` | Quiet Hours | Books, longform culture |

## Editing

- Add or change articles in `articles.json` and re-run `node build.js`.
- `pubDate` should be ISO 8601; the script converts to RFC 822 for RSS.
- `guid` only needs to be unique within an outlet — the script prefixes it with the outlet slug.
- Body paragraphs are separated by blank lines; the script wraps each in a `<p>` tag.
