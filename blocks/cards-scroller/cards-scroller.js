import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

function buildControls(track) {
  const controls = document.createElement('div');
  controls.className = 'cards-scroller-controls';

  const makeButton = (dir, label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cards-scroller-${dir}`;
    btn.setAttribute('aria-label', label);
    btn.addEventListener('click', () => {
      const item = track.querySelector(':scope > li');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = item ? item.getBoundingClientRect().width + gap : track.clientWidth;
      track.scrollBy({ left: dir === 'prev' ? -step : step, behavior: 'smooth' });
    });
    return btn;
  };

  const prev = makeButton('prev', 'Previous cards');
  const next = makeButton('next', 'Next cards');
  controls.append(prev, next);

  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 1;
    prev.disabled = track.scrollLeft <= 0;
    next.disabled = track.scrollLeft >= max;
    controls.hidden = max <= 0;
  };
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  requestAnimationFrame(update);

  return controls;
}

/**
 * Cards Scroller: one row per card [image | text], rendered as a
 * horizontally scrolling single row with prev/next controls.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-scroller-track';

  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture, img')) return;
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      const onlyMedia = cell.querySelector('picture') && cell.textContent.trim() === '';
      if (onlyMedia) {
        cell.className = 'cards-scroller-card-image';
      } else if (!cell.textContent.trim() && !cell.querySelector('picture')) {
        cell.remove();
      } else {
        cell.className = 'cards-scroller-card-body';
      }
    });

    // whole card clickable: mark the card when its body holds a single link
    const links = li.querySelectorAll('.cards-scroller-card-body a[href]');
    if (links.length === 1) li.classList.add('cards-scroller-linked');

    ul.append(li);
  });

  optimizePictures(ul);

  // source: card images fade in (0.2s) once loaded; only pending images are hidden
  ul.querySelectorAll('.cards-scroller-card-image img').forEach((img) => {
    if (img.complete) return;
    img.classList.add('cards-scroller-img-pending');
    const reveal = () => img.classList.remove('cards-scroller-img-pending');
    img.addEventListener('load', reveal, { once: true });
    img.addEventListener('error', reveal, { once: true });
  });

  block.textContent = '';
  block.append(ul, buildControls(ul));
}
