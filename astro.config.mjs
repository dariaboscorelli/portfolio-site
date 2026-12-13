import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Сайт на GitHub Pages: https://dariaboscorelli.github.io/portfolio-site/
  // После подключения своего домена: site: 'https://ваш-домен', base — удалить (или '/').
  site: 'https://dariaboscorelli.github.io',
  base: '/portfolio-site',
  devToolbar: { enabled: false },
  // Стили вшиваются прямо в каждую страницу, а не лежат отдельными файлами: пока GitHub Pages
  // пересобирает сайт после правки в админке, отдельный файл стилей может на секунды не отдаться,
  // и страница откроется без оформления. Со встроенными стилями страница всегда приходит целиком.
  build: { inlineStylesheets: 'always' },
});
