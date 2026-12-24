#!/usr/bin/env node
// Encrypts the private climbing gallery into public/climbing-vault/.
//
//   CLIMBING_PASSWORD='…' node scripts/build-climbing-vault.mjs <source-dir>
//
// <source-dir> holds gallery.json plus, for every photo id listed in it,
// <id>-l.jpg (large, ~1800px) and <id>-s.jpg (thumbnail, ~640px).
// Keep that folder out of the repo: this repo is public, so only the
// encrypted output may be committed. The password is never written anywhere.
//
// gallery.json:
//   { "places": [ { "id", "name", "region", "when",
//                   "photos": [ { "file", "when", "w", "h" } ] } ] }

import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ITERATIONS = 600_000;
const source = process.argv[2];
const password = (process.env.CLIMBING_PASSWORD || '').trim();

if (!source || !password) {
  console.error(
    "Usage: CLIMBING_PASSWORD='…' node scripts/build-climbing-vault.mjs <source-dir>"
  );
  process.exit(1);
}

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/climbing-vault');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const salt = randomBytes(16);
const key = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');

function seal(name, plain) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  writeFileSync(join(out, name), Buffer.concat([iv, body, cipher.getAuthTag()]));
}

const gallery = JSON.parse(readFileSync(join(source, 'gallery.json'), 'utf8'));
let count = 0;

const places = gallery.places.map((place) => ({
  id: place.id,
  name: place.name,
  region: place.region,
  when: place.when,
  photos: place.photos.map((photo) => {
    // Random public names, so file names say nothing about the contents.
    const id = randomBytes(8).toString('hex');
    seal(`${id}-l.bin`, readFileSync(join(source, `${photo.file}-l.jpg`)));
    seal(`${id}-s.bin`, readFileSync(join(source, `${photo.file}-s.jpg`)));
    count += 1;
    return { id, when: photo.when, w: photo.w, h: photo.h };
  }),
}));

seal('index.bin', Buffer.from(JSON.stringify({ places })));
writeFileSync(
  join(out, 'meta.json'),
  JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iterations: ITERATIONS, salt: salt.toString('base64') })
);

console.log(`Sealed ${count} photos across ${places.length} places into ${out}`);
