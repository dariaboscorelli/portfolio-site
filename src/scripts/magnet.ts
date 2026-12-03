// «Магнит» для кнопок .btn (стили — в styles/global.css).
// Когда курсор подходит к кнопке ближе ZONE, кнопка сдвигается к нему: на PULL_X / PULL_Y от расстояния
// между курсором и её центром; надпись внутри сдвигается ещё на TEXT_X / TEXT_Y.
// Чтобы кнопки не наезжали друг на друга и на соседей (вторая кнопка, ссылка на Telegram, фото):
// — одновременно тянется только одна кнопка — ближайшая к курсору;
// — кнопка сдвигается в сторону соседа не дальше середины промежутка между ними (минус SAFE),
//   поэтому даже когда одна кнопка ещё возвращается, а другая уже тянется, между ними остаётся зазор.
// Работает только с мышью; если в системе включено «уменьшить движение» — кнопки не двигаются.

const ZONE = 24; // px — на каком расстоянии от края кнопки начинает работать магнит
const PULL_X = 0.25; // насколько кнопка тянется за курсором по горизонтали
const PULL_Y = 0.35; // … и по вертикали
const TEXT_X = 0.12; // насколько сильнее тянется надпись внутри кнопки
const TEXT_Y = 0.15;
const SAFE = 2; // px — запас до середины промежутка с соседом

const buttons = Array.from(document.querySelectorAll<HTMLElement>('.btn'));

if (
  buttons.length &&
  matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  // надпись кнопки оборачиваем в span — она сдвигается отдельно от самой кнопки
  const inners = buttons.map((b) => {
    const s = document.createElement('span');
    s.className = 'btn__in';
    s.append(...Array.from(b.childNodes));
    b.append(s);
    return s;
  });

  // Где кнопка стоит без сдвига (в пикселях окна) и сколько пикселей окна в одном пикселе CSS
  // (на очень широких экранах сайт увеличен целиком — см. --zoom в global.css).
  const place = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const k = r.width / (parseFloat(cs.width) || r.width) || 1;
    if (cs.transform === 'none') return { r, k };
    const m = new DOMMatrixReadOnly(cs.transform);
    return { r: new DOMRect(r.left - m.m41 * k, r.top - m.m42 * k, r.width, r.height), k };
  };

  const release = (i: number) => {
    buttons[i].classList.remove('is-near');
    buttons[i].style.transform = '';
    inners[i].style.transform = '';
  };
  const releaseAll = () => buttons.forEach((_, i) => release(i));

  let x = 0;
  let y = 0;
  let raf = 0;

  const update = () => {
    raf = 0;
    // пока играет экран загрузки, кнопки под ним не трогаем
    if (document.documentElement.classList.contains('is-loading')) return releaseAll();

    const places = buttons.map(place);

    // ближайшая к курсору кнопка, до края которой не больше ZONE
    let near = -1;
    let nearest = Infinity;
    places.forEach(({ r, k }, i) => {
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      if (dx > ZONE * k || dy > ZONE * k) return;
      const d = Math.hypot(dx, dy);
      if (d < nearest) {
        nearest = d;
        near = i;
      }
    });

    buttons.forEach((b, i) => {
      if (i !== near) return release(i);
      const { r, k } = places[i];
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      let tx = dx * PULL_X;
      let ty = dy * PULL_Y;

      // соседи кнопки (всё, что стоит рядом с ней в том же блоке): не заходим дальше середины промежутка
      for (const n of Array.from(b.parentElement?.children ?? [])) {
        if (n === b) continue;
        const j = buttons.indexOf(n as HTMLElement);
        const o = j >= 0 ? places[j].r : n.getBoundingClientRect();
        if (!o.width || !o.height) continue;
        const half = (gap: number) => Math.max(0, gap / 2 - SAFE * k);
        if (o.top < r.bottom && o.bottom > r.top) {
          // сосед в том же ряду
          if (o.left >= r.right) tx = Math.min(tx, half(o.left - r.right));
          else if (o.right <= r.left) tx = Math.max(tx, -half(r.left - o.right));
        }
        if (o.left < r.right && o.right > r.left) {
          // сосед сверху или снизу
          if (o.top >= r.bottom) ty = Math.min(ty, half(o.top - r.bottom));
          else if (o.bottom <= r.top) ty = Math.max(ty, -half(r.top - o.bottom));
        }
      }

      b.classList.add('is-near');
      b.style.transform = `translate(${(tx / k).toFixed(2)}px, ${(ty / k).toFixed(2)}px)`;
      inners[i].style.transform = `translate(${((dx * TEXT_X) / k).toFixed(2)}px, ${((dy * TEXT_Y) / k).toFixed(2)}px)`;
    });
  };

  let moved = false;
  const schedule = () => {
    if (moved && !raf) raf = requestAnimationFrame(update);
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      moved = true;
      schedule();
    },
    { passive: true },
  );
  // страница прокрутилась под неподвижным курсором — пересчитываем, какая кнопка теперь рядом
  addEventListener('scroll', schedule, { passive: true });
  // курсор ушёл из окна или окно потеряло фокус — все кнопки возвращаются на место
  document.documentElement.addEventListener('mouseleave', releaseAll);
  addEventListener('blur', releaseAll);
}
