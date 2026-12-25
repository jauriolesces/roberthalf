import { createOptimizedPicture } from '../../scripts/aem.js';
import { cellChildren, moveInstrumentation } from '../../scripts/scripts.js';

// source rendition rectangle1_1680x1200
const IMAGE_SIZE = { width: 1680, height: 1200 };

function isMediaOnly(el) {
  return !!el.querySelector?.('picture, img') && el.textContent.trim() === '';
}

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ media: '(min-width: 1024px)', width: '1200' }, { width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/** Reserve the image box before it loads (no layout shift). */
function sizeImages(root) {
  root.querySelectorAll('img').forEach((img) => {
    if (!img.getAttribute('width')) img.width = IMAGE_SIZE.width;
    if (!img.getAttribute('height')) img.height = IMAGE_SIZE.height;
  });
}

/**
 * Columns Media Split (source: rhcl-block-paired-content variant split,
 * accent image-rounded). One row: [image | heading, intro, checklist, CTA].
 * @param {Element} block
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-media-split-row');
    [...row.children].forEach((cell) => {
      if (isMediaOnly(cell)) {
        cell.classList.add('columns-media-split-media');
        optimizePictures(cell);
        sizeImages(cell);
        return;
      }
      cell.classList.add('columns-media-split-content');
      const children = cellChildren(cell);
      children.filter((el) => el.tagName === 'UL').forEach((ul) => ul.classList.add('columns-media-split-checklist'));
      const ctas = children.filter((el) => el.tagName === 'P').filter((p) => {
        const links = [...p.querySelectorAll('a[href]')];
        return links.length && p.textContent.trim() === links.map((a) => a.textContent).join('').trim();
      });
      ctas.forEach((p) => p.classList.add('columns-media-split-cta'));
    });
  });
}
