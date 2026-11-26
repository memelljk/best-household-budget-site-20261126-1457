// Rumah Tangga — program penyerahan entry (Node 22, pustaka standar saja).
//
// Situsnya adalah berkas statis di app/ (modul ES + CSS, tanpa build step) yang
// dibuka peramban di app/index.html. Program ini menyerahkan situs itu: menyalin
// app/ dan screenshots/ dari samping berkas ini ke /output, lalu menulis
// /output/dossier.json — ringkasan yang dibaca juri (screenshot, berkas first
// load beserta ukurannya, dan sumber situs) — memakai pustaka make.fun yang
// divendor di vendor/makefun-frontend.ts. Berkas vendor itu jangan diubah:
// pemeriksa membandingkan dossier.json dengan hasil hitungan salinannya sendiri.
//
// Di luar wadah penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Batas pemeriksa (sesuai gerbang): teks dossier dibatasi 160 KiB; maksimal
// 4 screenshot @ 256 KiB; app/ maksimal 993 entri dan 16 MiB.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
