import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const STEP_HEADING = /^H[3-6]$/;
// source squircle rendition (squircle2-sq2-960x960)
const IMAGE_SIZE = { width: 960, height: 960 };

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

// rendered photo width: 408px from 1024px (the wide source), 288px below
const DM_WIDTHS = { wide: 408, narrow: 288 };

/**
 * Scene7 renditions sized to the photo (1x and 2x density) instead of the generic
 * 2000/750px widths, so each screen downloads only what it can show.
 */
function sizeDynamicMedia(root) {
  const resize = (url, width) => url.replace(/([?&])wid=\d+/, `$1wid=${width}`);
  const isDm = (url) => url.includes('/is/image/') && /[?&]wid=\d+/.test(url);
  root.querySelectorAll('picture').forEach((picture) => {
    picture.querySelectorAll('source').forEach((source) => {
      const url = source.srcset.trim().split(/\s+/)[0];
      if (!isDm(url)) return;
      const width = source.media ? DM_WIDTHS.wide : DM_WIDTHS.narrow;
      source.srcset = `${resize(url, width)} 1x, ${resize(url, width * 2)} 2x`;
    });
    const img = picture.querySelector('img');
    const src = img?.getAttribute('src') || '';
    if (isDm(src)) img.src = resize(src, DM_WIDTHS.narrow * 2);
  });
}

/**
 * Reserve the image box before it loads (no layout shift). The photo is lazy-loaded
 * unless the block sits in the first two sections, where it can be in the first
 * viewport (it is the largest image on screen on desktop below the job search hero).
 */
function sizeImages(root, eager) {
  root.querySelectorAll('img').forEach((img) => {
    if (!img.getAttribute('width')) img.width = IMAGE_SIZE.width;
    if (!img.getAttribute('height')) img.height = IMAGE_SIZE.height;
    img.loading = eager ? 'eager' : 'lazy';
  });
}

/**
 * Splits a text cell into intro content and an ordered list of steps.
 * Every H3 (or lower) heading starts a step; following siblings belong to it.
 * @returns {boolean} true when steps were found
 */
function buildSteps(cell) {
  const children = [...cell.children];
  if (!children.some((el) => STEP_HEADING.test(el.tagName))) return false;

  const intro = document.createElement('div');
  intro.className = 'columns-steps-intro';
  const list = document.createElement('ol');
  list.className = 'columns-steps-list';
  let body = null;

  children.forEach((el) => {
    if (STEP_HEADING.test(el.tagName)) {
      const li = document.createElement('li');
      li.className = 'columns-steps-step';
      const number = document.createElement('span');
      number.className = 'columns-steps-number';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = list.children.length + 1;
      body = document.createElement('div');
      body.className = 'columns-steps-step-body';
      el.classList.add('columns-steps-step-title');
      body.append(el);
      li.append(number, body);
      list.append(li);
    } else if (body) {
      body.append(el);
    } else {
      intro.append(el);
    }
  });

  cell.textContent = '';
  if (intro.children.length) cell.append(intro);
  cell.append(list);
  return true;
}

/**
 * Columns Steps (source: rhcl-block-sequence variant vertical).
 * One row: [image | heading, intro, then per step: H3 + paragraph].
 * Step numbers come from the order of the steps.
 * @param {Element} block
 */
export default function decorate(block) {
  const section = block.closest('.section');
  const sections = section?.parentElement ? [...section.parentElement.children] : [];
  const eager = sections.indexOf(section) > -1 && sections.indexOf(section) <= 1;
  [...block.children].forEach((row) => {
    row.classList.add('columns-steps-row');
    [...row.children].forEach((cell) => {
      if (isMediaOnly(cell)) {
        cell.classList.add('columns-steps-media');
        optimizePictures(cell);
        sizeDynamicMedia(cell);
        sizeImages(cell, eager);
      } else {
        cell.classList.add('columns-steps-content');
        buildSteps(cell);
      }
    });
  });
}
