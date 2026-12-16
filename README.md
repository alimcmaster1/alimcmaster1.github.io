# Alistair McMaster

Personal site for writing, photographs, and CV.

Requires Node 20+.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Structure

- `/` — full-bleed home
- `/blog` — Substack posts + subscribe embed ([Strudel and occasional summits](https://aliclimbing.substack.com/))
- `/tech` — tech blog; posts live in `src/content/tech/`
- `/photos` — gallery
- `/cv` — curriculum vitae

Content lives in `src/content/`. Replace images in `src/assets/photos/`.
