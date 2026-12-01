// Общие правила лёгких копий картинок — их используют и скрипт scripts/optimize-images.mjs,
// и страницы сайта (src/lib/opt.ts).
import { createHash } from 'node:crypto';
import { parse } from 'node:path';

/** откуда берём оригиналы (сюда их загружает админка) */
export const SRC_DIR = 'public/images/uploads';
/** куда кладём лёгкие копии; папка создаётся при сборке и в репозиторий не попадает */
export const OUT_DIR = 'public/_opt';
export const OUT_URL = '/_opt/';
/** ширины копий: 960 — плитки и обычные экраны, 1920 — кейсы на экранах высокой чёткости */
export const WIDTHS = [960, 1920];
/** какие файлы сжимаем */
export const RASTER = /\.(png|jpe?g|webp)$/i;

/** короткий отпечаток содержимого: если файл перезалили под тем же именем, копия пересоздастся */
export const hashOf = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 8);

/** имя копии: «обложка.png» → «обложка.1a2b3c4d.w960.webp» */
export const optName = (file, hash, width) => `${parse(file).name}.${hash}.w${width}.webp`;
