import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let blockCount = 0;

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/** A paragraph whose whole text is bold (or a heading) is the column title. */
function isTitle(el) {
  if (/^H[2-6]$/.test(el.tagName)) return true;
  if (el.tagName !== 'P') return false;
  const strong = el.querySelector(':scope > strong, :scope > b');
  return !!strong && !el.querySelector('a') && el.textContent.trim() === strong.textContent.trim();
}

/**
 * Cards Link List (source: rhcl-action-card variant hyperlink-list).
 * One row per card: [optional image | bold title paragraph + list of links].
 * @param {Element} block
 */
export default function decorate(block) {
  blockCount += 1;
  const ul = document.createElement('ul');
  ul.className = 'cards-link-list-list';

  [...block.children].forEach((row, r) => {
    if (!row.textContent.trim() && !row.querySelector('picture, img')) return;
    const li = document.createElement('li');
    li.className = 'cards-link-list-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasMedia = !!cell.querySelector('picture, img');
      if (!cell.textContent.trim() && !hasMedia) {
        cell.remove();
      } else if (hasMedia && !cell.textContent.trim()) {
        cell.className = 'cards-link-list-card-image';
      } else {
        cell.className = 'cards-link-list-card-body';
        const title = [...cell.children].find(isTitle);
        const list = cell.querySelector(':scope > ul, :scope > ol');
        if (title) {
          title.classList.add('cards-link-list-title');
          if (list) {
            title.id = title.id || `cards-link-list-${blockCount}-${r + 1}`;
            list.setAttribute('aria-labelledby', title.id);
          }
        }
        list?.classList.add('cards-link-list-links');
      }
    });
    ul.append(li);
  });

  optimizePictures(ul);
  block.textContent = '';
  block.append(ul);
}
