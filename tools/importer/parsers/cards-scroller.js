/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-scroller. Base: cards.
 * Source: https://www.roberthalf.com/us/en
 * Selector: .cmp-rhcl-scrolling-cards-collection-block-wrapper.rhcl__background--none
 *           rhcl-block-scrolling-cards-collection
 * Model: container of cards-scroller-card items: image (+imageAlt), text (richtext).
 * One row per rhcl-content-card: [image | linked title heading + description].
 * The section heading (h2) is default content and is kept before the block.
 * The image stays outside the title link so the DM transformer converts it.
 */
export default function parse(element, { document }) {
  // Keep the collection heading as default content above the block.
  const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
  if (heading) {
    const h2 = document.createElement('h2');
    h2.textContent = heading.textContent.trim();
    element.before(h2);
  } else if (element.getAttribute('component-title')) {
    const h2 = document.createElement('h2');
    h2.textContent = element.getAttribute('component-title').trim();
    element.before(h2);
  }

  const cards = Array.from(element.querySelectorAll('rhcl-content-card'));
  const cells = [];

  cards.forEach((card) => {
    // Image cell
    const imageFrag = document.createDocumentFragment();
    const srcImg = card.querySelector('img[slot="image"], img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    // Text cell: linked title + description
    const textFrag = document.createDocumentFragment();
    const textNodes = [];

    // Optional eyebrow (find-jobs: eyebrow="Landing a job"); homepage cards have none.
    const eyebrow = (card.getAttribute('eyebrow') || '').trim();
    if (eyebrow) {
      const p = document.createElement('p');
      p.textContent = eyebrow;
      textNodes.push(p);
    }

    const titleLink = card.querySelector('a[slot="headline"], a.rhcl-interactive-heading__link');
    const titleEl = titleLink || card.querySelector('[slot="headline"], h2, h3, h4');
    const titleText = (titleEl && titleEl.textContent.trim()) || (card.getAttribute('component-title') || '').trim();
    const href = (titleLink && titleLink.getAttribute('href'))
      || card.getAttribute('cta-destination') || card.getAttribute('href') || '';
    if (titleText) {
      const h3 = document.createElement('h3');
      if (href) {
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = titleText;
        h3.appendChild(a);
      } else {
        h3.textContent = titleText;
      }
      textNodes.push(h3);
    }

    const copyEl = card.querySelector('[slot="copy"], span.rhcl-typography--body2');
    const copyText = (copyEl && copyEl.textContent.trim()) || (card.getAttribute('copy') || '').trim();
    if (copyText) {
      const p = document.createElement('p');
      p.textContent = copyText;
      textNodes.push(p);
    }

    if (textNodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      textNodes.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-scroller', cells });
  element.replaceWith(block);
}
