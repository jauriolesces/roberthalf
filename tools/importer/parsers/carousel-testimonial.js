/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-testimonial. Base: carousel.
 * Source: https://www.roberthalf.com/us/en
 * Selector: .cmp-rhcl-scrolling-cards-collection-block-wrapper:not(.rhcl__background--none)
 *           rhcl-block-scrolling-cards-collection
 * Model: container of carousel-testimonial-slide: image (+imageAlt), text (richtext).
 * One row per rhcl-content-card: [empty image | quote paragraph + attribution].
 * Quote text lives in the card's `copy` attribute and attribution in its
 * `job-title` attribute; slotted child content is used as a fallback.
 * The section heading (h2) is default content and is kept before the block.
 */
function slotText(card, names) {
  for (const name of names) {
    const el = card.querySelector(`[slot="${name}"]`);
    if (el && el.textContent.trim()) return el.textContent.trim();
  }
  return '';
}

export default function parse(element, { document }) {
  const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
  const headingText = (heading && heading.textContent.trim()) || (element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText;
    element.before(h2);
  }

  const cards = Array.from(element.querySelectorAll('rhcl-content-card'));
  const cells = [];

  cards.forEach((card) => {
    const imageFrag = document.createDocumentFragment();
    const srcImg = card.querySelector('img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const quote = (card.getAttribute('copy') || '').trim()
      || slotText(card, ['copy', 'quote'])
      || (card.querySelector('blockquote, p') ? card.querySelector('blockquote, p').textContent.trim() : '');
    const jobTitle = (card.getAttribute('job-title') || '').trim();
    const author = (card.getAttribute('author') || '').replace(/\s+/g, ' ').trim();
    const attribution = jobTitle
      || slotText(card, ['job-title', 'attribution', 'author'])
      || author;
    // find-jobs `review` cards carry both author (" - M.G ") and job-title
    // ("Bookkeeper, Hartford, CT"): the source shows the author in bold on its own
    // line above the job title, so the attribution paragraph is <strong>author</strong><br>title.
    // Homepage cards have no author attribute, so their output is unchanged.
    const showAuthor = Boolean(jobTitle && author && author !== jobTitle);

    const textFrag = document.createDocumentFragment();
    const nodes = [];
    if (quote) {
      const p = document.createElement('p');
      p.textContent = quote;
      nodes.push(p);
    }
    if (showAuthor) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = author;
      p.append(strong, document.createElement('br'), document.createTextNode(jobTitle));
      nodes.push(p);
    } else if (attribution) {
      const p = document.createElement('p');
      p.textContent = attribution;
      nodes.push(p);
    }
    if (nodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-testimonial', cells });
  element.replaceWith(block);
}
