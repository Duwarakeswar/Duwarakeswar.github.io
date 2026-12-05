# Duwarakeswar D S — Portfolio

Live at **https://duwarakeswar.github.io**

A single static page. No build step, no dependencies, no framework — open `index.html`
in a browser, or serve the folder.

```
index.html              the whole site, including the carousel script at the bottom
assets/portrait.jpeg    About portrait
assets/work/ll-*.jpg    The Last Login carousel, in order
assets/work/rg-*.jpg    RUGGED carousel, in order
files/                  resume + project PDFs (linked from the page)
```

Carousel slides are 1400×933 (3:2). Most were cropped out of the project PDFs; to add
one, drop a 3:2 JPEG into `assets/work/` and add an `<img>` with alt text to that
project's `.track`. The script counts the images itself — nothing else to update.

## Editing

Everything is in `index.html`. Styles are inline on the elements, as they came out of
the design tool; the only stylesheet is the `<style>` block in `<head>`, which holds the
base typography and the `:hover` rules.

Two things to watch for:

- The `<img>` tags carry HTML `width`/`height` attributes. Those **override** CSS
  `aspect-ratio`, so sizing an image needs an explicit CSS `height` (see the About
  portrait, which is pinned to 360×504 with `object-fit:contain`).
- Fonts load from Google Fonts. Offline, the page falls back to Helvetica/Arial and
  still lays out correctly.

## Deploying

GitHub Pages serves the `main` branch root. Push to `main` and it redeploys:

```sh
git add -A && git commit -m "..." && git push
```

## Origin

Authored in standalone Claude Design and converted to plain HTML on 5 December 2026,
ahead of that tool's shutdown on 14 December. The original authoring format wrapped the
page in `<x-dc>` / `<helmet>` elements and needed a `support.js` runtime to render;
none of that remains here.
