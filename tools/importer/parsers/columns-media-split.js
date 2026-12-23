/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-media-split. Base: columns.
 * Source: https://www.roberthalf.com/us/en/find-jobs
 * Selector: rhcl-block-paired-content
 * Model: columns (no field hints for Columns blocks).
 * One row, two cells: [accent image | H2, intro paragraph, bullet list, CTA link(s)].
 * Cell order follows `layout` (media-left -> image first; media-right -> text first).
 * CTA emphasis: primary-cta -> <strong>, secondary-cta -> <em>.
 * The image stays a plain <img> so the DM transformer converts it.
 */
function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

function ctaPara(document, src, wrapTag) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', src.getAttribute('href'));
  a.textContent = text(src);
  const wrap = document.createElement(wrapTag);
  wrap.appendChild(a);
  p.appendChild(wrap);
  return p;
}

export default function parse(element, { document }) {
  const imageCell = [];
  const srcImg = element.querySelector(':scope > img[slot="accent-image"]')
    || element.querySelector(':scope > img, :scope > picture img');
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.setAttribute('src', srcImg.getAttribute('src'));
    img.setAttribute('alt', srcImg.getAttribute('alt') || '');
    imageCell.push(img);
  }

  const textCell = [];
  const headingText = text(element.querySelector(':scope > [slot="headline"]'))
    || (element.getAttribute('headline') || element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText;
    textCell.push(h2);
  }
  const copyText = text(element.querySelector(':scope > [slot="copy"]'))
    || (element.getAttribute('copy') || '').trim();
  if (copyText) {
    const p = document.createElement('p');
    p.textContent = copyText;
    textCell.push(p);
  }

  element.querySelectorAll(':scope > rhcl-content-list, :scope > [slot="list"]').forEach((list) => {
    const items = Array.from(list.querySelectorAll('rhcl-content-list-item, li'))
      .map((item) => text(item))
      .filter(Boolean);
    if (!items.length) return;
    const ul = document.createElement('ul');
    items.forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    textCell.push(ul);
  });

  const primary = element.querySelector(':scope > a[slot="primary-cta"][href]');
  const secondary = element.querySelector(':scope > a[slot="secondary-cta"][href]');
  if (primary && text(primary)) textCell.push(ctaPara(document, primary, 'strong'));
  if (secondary && text(secondary)) textCell.push(ctaPara(document, secondary, 'em'));

  const mediaRight = (element.getAttribute('layout') || '').trim() === 'media-right';
  const cells = [mediaRight ? [textCell, imageCell] : [imageCell, textCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-media-split', cells });
  element.replaceWith(block);
}
