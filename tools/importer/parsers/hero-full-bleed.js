/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-full-bleed. Base: hero.
 * Source: https://www.roberthalf.com/us/en
 * Selector: rhcl-block-full-width-hero
 * Model (hero-full-bleed): image (+imageAlt collapsed), text (richtext).
 * Rows: [background image], [H1, intro copy, CTAs].
 * CTA labels/URLs live in attributes on the hero component
 * (primary-cta-label / primary-cta-destination, secondary-cta-*); anchors in
 * light DOM are used as a fallback.
 */
export default function parse(element, { document }) {
  // Row 1: background image. One DM asset served as Small/Medium/Large
  // renditions through <picture> sources (same crop, not distinct art
  // direction), so the whole <picture> is kept as the single image field; the
  // DM transformer turns it into one DM reference using the <img> src.
  const picture = element.querySelector('picture');
  const srcImg = (picture || element).querySelector('img');
  const imageFrag = document.createDocumentFragment();
  if (srcImg && srcImg.getAttribute('src')) {
    if (!srcImg.hasAttribute('alt')) srcImg.setAttribute('alt', '');
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(picture || srcImg);
  }

  // Row 2: text
  const textFrag = document.createDocumentFragment();
  const textNodes = [];

  const headline = element.querySelector('[slot="headline"], h1, h2');
  if (headline) {
    const h1 = document.createElement('h1');
    h1.innerHTML = headline.innerHTML.trim();
    textNodes.push(h1);
  } else if (element.getAttribute('component-title')) {
    const h1 = document.createElement('h1');
    h1.textContent = element.getAttribute('component-title');
    textNodes.push(h1);
  }

  const copy = element.querySelector('[slot="copy"], rhcl-typography');
  if (copy && copy.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = copy.textContent.trim();
    textNodes.push(p);
  }

  // CTAs: attributes first, then light-DOM anchors.
  const ctas = [];
  ['primary', 'secondary'].forEach((kind) => {
    const label = (element.getAttribute(`${kind}-cta-label`) || '').trim();
    const href = (element.getAttribute(`${kind}-cta-destination`) || '').trim();
    if (label && href) ctas.push({ kind, label, href });
  });
  if (!ctas.length) {
    [...element.querySelectorAll('a[href]')].forEach((a, i) => {
      const label = a.textContent.trim();
      if (label) ctas.push({ kind: i === 0 ? 'primary' : 'secondary', label, href: a.getAttribute('href') });
    });
  }
  ctas.forEach(({ kind, label, href }) => {
    const p = document.createElement('p');
    const wrap = document.createElement(kind === 'primary' ? 'strong' : 'em');
    const a = document.createElement('a');
    a.setAttribute('href', href);
    a.textContent = label;
    wrap.appendChild(a);
    p.appendChild(wrap);
    textNodes.push(p);
  });

  if (textNodes.length) {
    textFrag.appendChild(document.createComment(' field:text '));
    textNodes.forEach((n) => textFrag.appendChild(n));
  }

  const cells = [[imageFrag], [textFrag]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-full-bleed', cells });
  element.replaceWith(block);
}
