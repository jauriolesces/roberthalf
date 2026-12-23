import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const SHORT_QUOTE_LENGTH = 100;

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

function buildControls(track) {
  const controls = document.createElement('div');
  controls.className = 'carousel-testimonial-controls';
  const make = (dir, label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `carousel-testimonial-${dir}`;
    btn.setAttribute('aria-label', label);
    btn.addEventListener('click', () => {
      // source scrolls by one card's inner (border-excluded) width per click
      const slide = track.querySelector(':scope > li');
      const step = slide ? slide.clientWidth : track.clientWidth;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollBy({ left: dir === 'prev' ? -step : step, behavior: reduce ? 'auto' : 'smooth' });
    });
    return btn;
  };
  const prev = make('prev', 'Previous testimonial');
  const next = make('next', 'Next testimonial');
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
 * Carousel Testimonial: one row per slide [image (optional) | text].
 * Text holds the quote paragraph(s); the last paragraph is the attribution.
 * @param {Element} block
 */
export default function decorate(block) {
  const track = document.createElement('ul');
  track.className = 'carousel-testimonial-slides';
  track.setAttribute('aria-label', 'Testimonials');
  // scroll region without focusable children: keyboard users focus it, then scroll with arrows
  track.tabIndex = 0;

  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture')) return;
    const li = document.createElement('li');
    li.className = 'carousel-testimonial-slide';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      const hasText = cell.textContent.trim() !== '';
      if (!hasPicture && !hasText) cell.remove();
      else if (hasPicture && !hasText) cell.className = 'carousel-testimonial-image';
      else cell.className = 'carousel-testimonial-body';
    });

    const body = li.querySelector('.carousel-testimonial-body');
    if (body) {
      const parts = [...body.children];
      const figure = document.createElement('figure');
      const quote = document.createElement('blockquote');
      let caption = null;
      if (parts.length > 1) {
        caption = document.createElement('figcaption');
        caption.append(parts.pop());
      }
      quote.append(...parts);
      // source renders quotes under ~100 characters in a larger type style
      if (quote.textContent.trim().length < SHORT_QUOTE_LENGTH) li.classList.add('carousel-testimonial-short');
      figure.append(quote);
      if (caption) figure.append(caption);
      body.textContent = '';
      body.append(figure);
    }

    track.append(li);
  });

  optimizePictures(track);

  block.textContent = '';
  block.append(track, buildControls(track));
}
