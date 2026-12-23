/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-contained. Base: cards.
 * Source: https://www.roberthalf.com/us/en/find-jobs
 * Selector: .cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-content-card) rhcl-block-stacking-cards
 * Model: container of cards-contained-card items: image (+imageAlt/imageTitle collapsed),
 *   text (richtext).
 * One row per rhcl-content-card (contained-link-list tile):
 *   [empty image | :icon: paragraph, H3, copy paragraph, CTA link].
 * The source icon is a design-system icon name (`icon` attribute), authored as an
 * EDS icon token (`:briefcase:`, `:file:`) at the top of the text; the block JS
 * lifts it into the icon slot. CTA emphasis follows `cta-type`:
 * primary -> <strong>, secondary -> <em>.
 * The section heading (h2) is default content kept before the block.
 */
function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

export default function parse(element, { document }) {
  const headingText = text(element.querySelector(':scope > h2, :scope > [slot="headline"]'))
    || (element.getAttribute('headline') || element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText;
    element.before(h2);
  }

  const cards = Array.from(element.querySelectorAll('rhcl-content-card'));
  const cells = [];

  cards.forEach((card) => {
    // Image cell: an authored image, if the card has one (none on find-jobs).
    const imageFrag = document.createDocumentFragment();
    const srcImg = card.querySelector('img[slot="image"], img[slot="icon"]');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const nodes = [];
    const icon = (card.getAttribute('icon') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (icon && !imageFrag.childNodes.length) {
      const p = document.createElement('p');
      p.textContent = `:${icon}:`;
      nodes.push(p);
    }

    const titleText = text(card.querySelector(':scope > [slot="headline"]'))
      || (card.getAttribute('headline') || card.getAttribute('component-title') || '').trim();
    if (titleText) {
      const h3 = document.createElement('h3');
      h3.textContent = titleText;
      nodes.push(h3);
    }

    const copyText = text(card.querySelector(':scope > [slot="copy"]'))
      || (card.getAttribute('copy') || '').trim();
    if (copyText) {
      const p = document.createElement('p');
      p.textContent = copyText;
      nodes.push(p);
    }

    const ctaSrc = card.querySelector(':scope > a[slot="cta"][href]')
      || Array.from(card.querySelectorAll(':scope > a[href]')).find((a) => text(a));
    const ctaHref = (ctaSrc && ctaSrc.getAttribute('href')) || (card.getAttribute('cta-destination') || '').trim();
    const ctaLabel = text(ctaSrc) || (card.getAttribute('cta-label') || '').trim();
    if (ctaHref && ctaLabel) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', ctaHref);
      a.textContent = ctaLabel;
      const type = (card.getAttribute('cta-type') || '').trim();
      if (type === 'primary' || type === 'secondary') {
        const wrap = document.createElement(type === 'primary' ? 'strong' : 'em');
        wrap.appendChild(a);
        p.appendChild(wrap);
      } else {
        p.appendChild(a);
      }
      nodes.push(p);
    }

    const textFrag = document.createDocumentFragment();
    if (nodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-contained', cells });
  element.replaceWith(block);
}
