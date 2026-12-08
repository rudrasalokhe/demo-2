# Cable Studio concept

An animated portfolio concept for Cable Studio, using the images supplied for this project.

## Run locally

Requires Python 3. No package install or build is needed.

```sh
python -m http.server 4174 --bind 127.0.0.1 --directory dist
```

Open http://localhost:4174. Windows users can run `start-local.ps1`.

## Features

- Animated metallic cable motif and layered hero imagery.
- GSAP scroll-driven portfolio rail on desktop; native horizontal scrolling on mobile.
- Six curated selections with an accessible modal viewer, thumbnails and keyboard navigation.
- Verified studio email, Instagram and public team profile links.
- Email copy action and reduced-motion controls.

## Content

Images are cropped and optimized versions of user-provided screenshots; the originals remain unchanged. The descriptive selection titles are provisional and should be replaced with approved project names and credits before public launch. Contact details are based on studio-cable.com and the public cable.studio profile.

This project is separate from the City Studio Manchester concept.

## Deployment

Deploy the `dist` directory to a static host. The included Vercel configuration selects it automatically. Locally hosted font licenses are in `dist/fonts/licenses`; animation library license headers are retained in `dist/vendor`.
