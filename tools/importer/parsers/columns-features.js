/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-features. Base: columns.
 * Source: https://www.roberthalf.com/us/en
 * Selector: rhcl-block-paired-content
 * One row, two columns: [illustration | stacked features (heading + paragraph)].
 * Columns blocks take no xwalk field hints.
 * Feature icons are system icon names in an `icon` attribute (no image asset),
 * so they are not carried into content.
 */
export default function parse(element, { document }) {
  // Column 1: accent illustration
  const mediaCell = [];
  const srcImg = element.querySelector(':scope > img, img[slot="accent-image"]')
    || Array.from(element.querySelectorAll('img')).find((img) => !img.closest('rhcl-content-card'));
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.setAttribute('src', srcImg.getAttribute('src'));
    img.setAttribute('alt', srcImg.getAttribute('alt') || '');
    mediaCell.push(img);
  }

  // Column 2: features
  const featureCell = [];
  Array.from(element.querySelectorAll('rhcl-content-card')).forEach((card) => {
    const headEl = card.querySelector('[slot="headline"], h2, h3, h4');
    const title = (headEl && headEl.textContent.trim()) || (card.getAttribute('component-title') || '').trim();
    if (title) {
      const level = headEl && /^H[1-6]$/.test(headEl.tagName) ? headEl.tagName.toLowerCase() : 'h3';
      const h = document.createElement(level);
      h.textContent = title;
      featureCell.push(h);
    }
    const copyEl = card.querySelector('[slot="copy"]') || card.querySelector('span');
    const copy = (copyEl && copyEl.textContent.trim()) || (card.getAttribute('copy') || '').trim();
    if (copy) {
      const p = document.createElement('p');
      p.textContent = copy;
      featureCell.push(p);
    }
  });

  const cells = [[mediaCell, featureCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-features', cells });
  element.replaceWith(block);
}
