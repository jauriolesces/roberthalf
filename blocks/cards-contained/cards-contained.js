import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

const ICON_TOKEN = /^:([a-z0-9-]+):$/;

/**
 * A `:name:` icon token left as plain text (local preview / unconverted content)
 * becomes the same span.icon > img markup the EDS pipeline produces.
 * @param {Element} p paragraph holding only the token
 */
function tokenToIcon(p) {
  const [, name] = p.textContent.trim().match(ICON_TOKEN);
  const span = document.createElement('span');
  span.className = `icon icon-${name}`;
  p.textContent = '';
  p.append(span);
}

function decorateIconSpans(root) {
  root.querySelectorAll('span.icon').forEach((span) => {
    let img = span.querySelector('img');
    if (!img) {
      const name = [...span.classList].find((c) => c.startsWith('icon-'))?.substring(5);
      if (!name) return;
      img = document.createElement('img');
      img.src = `${window.hlx?.codeBasePath || ''}/icons/${name}.svg`;
      img.alt = '';
      img.loading = 'lazy';
      span.append(img);
    }
    // tint the line icon via mask (source icon colour); the img stays as fallback
    span.style.setProperty('--cards-contained-icon', `url("${img.src}")`);
  });
}

function isLinkOnly(el) {
  if (el.tagName !== 'P') return false;
  const links = [...el.querySelectorAll('a[href]')];
  return links.length > 0 && el.textContent.trim() === links.map((a) => a.textContent).join('').trim();
}

/**
 * Cards Contained (source: rhcl-content-card type tile, contained-link-list).
 * One row per card: [icon image | H3, copy, CTA link].
 * An icon may also be authored as `:name:` (span.icon) at the start of the text.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-contained-list';

  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture, img, .icon')) return;
    const li = document.createElement('li');
    li.className = 'cards-contained-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    let iconCell = null;
    let body = null;
    [...li.children].forEach((cell) => {
      const hasMedia = !!cell.querySelector('picture, img');
      if (!cell.textContent.trim() && !hasMedia) {
        cell.remove();
      } else if (hasMedia && !cell.textContent.trim()) {
        iconCell = cell;
      } else {
        body = cell;
      }
    });

    if (body && !iconCell) {
      // `:icon:` paragraph at the top of the text becomes the card icon
      const first = body.firstElementChild;
      if (first?.tagName === 'P' && !first.children.length
        && ICON_TOKEN.test(first.textContent.trim())) {
        tokenToIcon(first);
      }
      if (first?.tagName === 'P' && first.querySelector('.icon') && !first.textContent.trim()) {
        iconCell = document.createElement('div');
        iconCell.append(first);
        li.prepend(iconCell);
      }
    }

    if (iconCell) {
      iconCell.className = 'cards-contained-card-icon';
      decorateIconSpans(iconCell);
      iconCell.querySelectorAll('img').forEach((img) => {
        if (!img.getAttribute('width')) img.width = 32;
        if (!img.getAttribute('height')) img.height = 32;
        // decorative: the heading names the card
        if (!img.alt) img.setAttribute('aria-hidden', 'true');
      });
    }
    if (body) {
      body.className = 'cards-contained-card-body';
      [...body.children].filter(isLinkOnly).forEach((p) => p.classList.add('cards-contained-cta'));
    }
    ul.append(li);
  });

  optimizePictures(ul);
  block.textContent = '';
  block.append(ul);
}
