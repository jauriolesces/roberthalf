/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-stats. Base: cards.
 * Source: https://www.roberthalf.com/us/en
 * Selector: rhcl-block-data-visualization
 * Model: container of cards-stats-card items: image (+imageAlt), text (richtext).
 * One row per rhcl-content-card: [empty image | strong value paragraph + caption].
 * Stat values are kept as strong paragraphs, not headings. The section heading
 * (h2) is default content and is kept before the block.
 */
export default function parse(element, { document }) {
  const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
  if (heading) {
    const h2 = document.createElement('h2');
    h2.textContent = heading.textContent.trim();
    element.before(h2);
  }

  const cards = Array.from(element.querySelectorAll('rhcl-content-card'));
  const cells = [];

  cards.forEach((card) => {
    // Image cell (stat cards have no image in the source; keep cell, no hint when empty)
    const imageFrag = document.createDocumentFragment();
    const srcImg = card.querySelector('img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const textFrag = document.createDocumentFragment();
    const textNodes = [];

    const valueEl = card.querySelector('[slot="headline"], h2, h3, h4');
    const value = (valueEl && valueEl.textContent.trim()) || (card.getAttribute('component-title') || '').trim();
    if (value) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = value;
      p.appendChild(strong);
      textNodes.push(p);
    }

    const copyEl = card.querySelector('[slot="copy"]') || card.querySelector('span');
    if (copyEl && copyEl.textContent.trim()) {
      const paras = Array.from(copyEl.querySelectorAll('p')).filter((p) => p.textContent.trim());
      if (paras.length) {
        paras.forEach((para) => {
          const p = document.createElement('p');
          p.innerHTML = para.innerHTML.trim();
          textNodes.push(p);
        });
      } else {
        const p = document.createElement('p');
        p.textContent = copyEl.textContent.trim();
        textNodes.push(p);
      }
    } else if (card.getAttribute('copy')) {
      const p = document.createElement('p');
      p.textContent = card.getAttribute('copy').trim();
      textNodes.push(p);
    }

    if (textNodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      textNodes.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-stats', cells });
  element.replaceWith(block);
}
