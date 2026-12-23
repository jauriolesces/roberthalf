/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-link-list. Base: cards.
 * Source: https://www.roberthalf.com/us/en/find-jobs
 * Selector: .cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards
 * Model: container of cards-link-list-card items: image (+imageAlt/imageTitle collapsed),
 *   text (richtext).
 * One row per rhcl-action-card[variant=hyperlink-list]:
 *   [empty image | bold title paragraph + bullet list of links].
 * Card title comes from the `headline` attribute; links are the <a slot="link">
 * children (restored from shadow DOM by roberthalf-cleanup beforeTransform).
 * The section heading and intro copy are default content kept before the block.
 */
function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

export default function parse(element, { document }) {
  // Section default content: heading + intro copy, placed before the block.
  const headingText = text(element.querySelector(':scope > h2, :scope > [slot="headline"]'))
    || (element.getAttribute('headline') || element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText;
    element.before(h2);
  }
  const copyText = text(element.querySelector(':scope > [slot="copy"]'))
    || (element.getAttribute('copy') || '').trim();
  if (copyText) {
    const p = document.createElement('p');
    p.textContent = copyText;
    element.before(p);
  }

  const cards = Array.from(element.querySelectorAll('rhcl-action-card'));
  const cells = [];

  cards.forEach((card) => {
    const textFrag = document.createDocumentFragment();
    const nodes = [];

    const title = (card.getAttribute('headline') || '').trim()
      || text(card.querySelector(':scope > [slot="headline"]'))
      || (card.getAttribute('component-title') || '').trim();
    if (title) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = title;
      p.appendChild(strong);
      nodes.push(p);
    }

    let links = Array.from(card.querySelectorAll(':scope > a[slot="link"][href]'));
    if (!links.length) links = Array.from(card.querySelectorAll('a[href]'));
    // Live hydrated DOM without the cleanup transformer: links sit in the shadow root.
    if (!links.length && card.shadowRoot) {
      links = Array.from(card.shadowRoot.querySelectorAll('rhcl-list-item-base a[href]'));
      if (!links.length) links = Array.from(card.shadowRoot.querySelectorAll('a[href]'));
    }
    links = links.filter((a) => text(a));
    if (links.length) {
      const ul = document.createElement('ul');
      links.forEach((src) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.setAttribute('href', src.getAttribute('href'));
        a.textContent = text(src);
        li.appendChild(a);
        ul.appendChild(li);
      });
      nodes.push(ul);
    }

    if (nodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textFrag.appendChild(n));
    }

    // Image column is optional and empty for hyperlink-list cards.
    cells.push(['', textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-link-list', cells });
  element.replaceWith(block);
}
