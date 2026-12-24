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
- `/tech` — tech blog; posts are standalone pages in `public/`, listed in `src/content/tech.js`
- `/photos` — gallery
- `/cv` — curriculum vitae
- `/climbing` — private, password-protected climbing gallery (linked from the footer)

Content lives in `src/content/`. Replace images in `src/assets/photos/`.

## Private climbing gallery

This repo is public, so the photos behind `/climbing` are committed only as
AES-256-GCM ciphertext in `public/climbing-vault/`. The browser derives the key
from the password (PBKDF2) and decrypts in place; nothing is readable without it.

To change the photos or the password, keep the originals in a folder outside
the repo (see the header of `scripts/build-climbing-vault.mjs` for the layout)
and re-run:

```bash
CLIMBING_PASSWORD='…' node scripts/build-climbing-vault.mjs /path/to/originals
```

Never commit the originals or the password.
