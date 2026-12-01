// Лёгкие копии картинок для сайта. Запускается перед сборкой (npm run build).
// Из каждой картинки в public/images/uploads делаем WebP шириной 960 px и, если оригинал крупнее,
// 1920 px — в папку public/_opt. Оригиналы не трогаем: в админке остаётся то, что загрузили.
// Уже сделанные копии не пересоздаются; копии удалённых или заменённых картинок удаляются.
import { readdir, readFile, mkdir, unlink, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SRC_DIR, OUT_DIR, WIDTHS, RASTER, hashOf, optName } from '../src/lib/opt-shared.mjs';

const QUALITY = 82; // качество WebP: на глаз как оригинал, вес в разы меньше

// sharp ставится вместе с Astro. Если его вдруг нет — сайт всё равно собирается, просто с оригиналами.
let sharp;
try {
  sharp = (await import('sharp')).default;
} catch (e) {
  console.warn(`Сжатие картинок пропущено: не удалось загрузить sharp (${e.message}). Сайт будет с оригиналами.`);
  process.exit(0);
}

await mkdir(OUT_DIR, { recursive: true });
const files = existsSync(SRC_DIR) ? (await readdir(SRC_DIR)).filter((f) => RASTER.test(f)) : [];
const keep = new Set();
let made = 0;
let before = 0;
let after = 0;

for (const file of files) {
  const buf = await readFile(join(SRC_DIR, file));
  const hash = hashOf(buf);
  let width = 0;
  try {
    ({ width = 0 } = await sharp(buf).metadata());
  } catch {
    console.warn(`  пропускаю (не картинка?): ${file}`);
    continue;
  }
  // 1920 делаем, только если оригинал заметно шире 960 — иначе хватает одной копии
  const targets = WIDTHS.filter((w, i) => i === 0 || width > w * 0.57);
  for (const target of targets) {
    const name = optName(file, hash, target);
    keep.add(name);
    const out = join(OUT_DIR, name);
    if (!existsSync(out)) {
      try {
        await sharp(buf)
          .rotate() // учитываем поворот фото с телефона
          .resize({ width: Math.min(target, width), withoutEnlargement: true })
          .webp({ quality: QUALITY, effort: 5 })
          .toFile(out);
        made++;
      } catch (e) {
        // одна неудачная картинка не мешает публикации: на сайте для неё останется оригинал
        console.warn(`  не удалось сжать ${file}: ${e.message}`);
        continue;
      }
    }
    if (target === WIDTHS[0]) {
      before += buf.length;
      after += (await stat(out)).size;
    }
  }
}

let removed = 0;
for (const name of await readdir(OUT_DIR)) {
  if (!keep.has(name)) {
    await unlink(join(OUT_DIR, name));
    removed++;
  }
}

const mb = (n) => (n / 1048576).toFixed(1);
console.log(
  `Картинки: ${files.length}, новых копий: ${made}, удалено старых: ${removed}. ` +
    `Оригиналы ${mb(before)} МБ → копии 960 px ${mb(after)} МБ`,
);
