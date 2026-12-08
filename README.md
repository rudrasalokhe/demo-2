# Cable Studio concept

An animated portfolio concept for Cable Studio, using the images supplied for this project.

## Run locally

Requires Python 3. No package install or build is needed.

```sh
python -m http.server 4174 --bind 127.0.0.1 --directory dist
```

Open http://localhost:4174. Windows users can run `start-local.ps1`.

## Features

- Rounded editorial grid inspired by the supplied fashion website reference.
- Featured-image controls and direct image/contact actions.
- A filterable gallery containing all 15 supplied images.
- Neutral numbered captions, a modal viewer, thumbnails and keyboard navigation.
- Verified studio email, Instagram and public team profile links.
- Clipboard fallback, responsive layouts and reduced-motion controls.

## Content

Images are cropped and optimized user-provided screenshots; originals remain unchanged. Captions describe visible content and use image numbers, without inventing client names, project titles or production credits. Contact details are based on studio-cable.com and the public cable.studio profile. This is an initial concept for discussion.

This project is separate from the City Studio Manchester concept.

## Deployment

Deploy the `dist` directory to a static host. The included Vercel configuration selects it automatically. Locally hosted font licenses are in `dist/fonts/licenses`; animation library license headers are retained in `dist/vendor`.
