// Адреса лёгких копий картинок (их делает scripts/optimize-images.mjs при сборке).
// Если копии нет (например, скрипт не запускали), используется оригинал — сайт не ломается.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { OUT_DIR, OUT_URL, WIDTHS, RASTER, hashOf, optName } from './opt-shared.mjs';
import { u } from './url';

type Variant = { width: number; url: string };
const memo = new Map<string, Variant[]>();

/** готовые копии картинки, от меньшей к большей; [] — копий нет */
function variants(src?: string): Variant[] {
  if (!src || !RASTER.test(src) || !src.startsWith('/images/uploads/')) return [];
  if (memo.has(src)) return memo.get(src)!;
  const file = decodeURI(src.slice('/images/uploads/'.length));
  const path = join(process.cwd(), 'public', 'images', 'uploads', file);
  let list: Variant[] = [];
  if (existsSync(path)) {
    const hash = hashOf(readFileSync(path));
    list = WIDTHS.map((width) => ({ width, name: optName(file, hash, width) }))
      .filter((v) => existsSync(join(process.cwd(), OUT_DIR, v.name)))
      .map((v) => ({ width: v.width, url: u(OUT_URL + v.name) }));
  }
  memo.set(src, list);
  return list;
}

/** адрес картинки шириной не меньше `width` (или самой крупной копии); без копий — оригинал */
export function optSrc(src: string | undefined, width = 960): string | undefined {
  if (!src) return undefined;
  const list = variants(src);
  if (!list.length) return u(src);
  return (list.find((v) => v.width >= width) ?? list[list.length - 1]).url;
}

/** srcset для <img>: браузер сам берёт 960 или 1920 в зависимости от экрана */
export function optSrcset(src?: string): string | undefined {
  const list = variants(src);
  return list.length > 1 ? list.map((v) => `${v.url} ${v.width}w`).join(', ') : undefined;
}
