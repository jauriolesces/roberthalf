/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-steps. Base: columns.
 * Source: https://www.roberthalf.com/us/en/find-jobs
 * Selector: rhcl-block-sequence
 * Model: columns (no field hints for Columns blocks).
 * One row, two cells:
 *   [accent image | H2, intro paragraph, then per rhcl-sequence-step: H3 + paragraph]
 * Step numbers are derived by the block JS from order, so they are not authored.
 * The image stays a plain <img> so the DM transformer converts it.
 */
function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

export default function parse(element, { document }) {
  // Image cell
  const imageCell = [];
  const srcImg = element.querySelector(':scope > img[slot="accent-image"]')
    || element.querySelector(':scope > img, :scope > picture img');
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.setAttribute('src', srcImg.getAttribute('src'));
    img.setAttribute('alt', srcImg.getAttribute('alt') || '');
    imageCell.push(img);
  }

  // Text cell
  const textCell = [];
  const headingText = text(element.querySelector(':scope > [slot="headline"]'))
    || (element.getAttribute('headline') || element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText;
    textCell.push(h2);
  }
  const introText = text(element.querySelector(':scope > [slot="copy"]'))
    || (element.getAttribute('copy') || '').trim();
  if (introText) {
    const p = document.createElement('p');
    p.textContent = introText;
    textCell.push(p);
  }

  element.querySelectorAll(':scope > rhcl-sequence-step').forEach((step) => {
    const title = text(step.querySelector(':scope > [slot="headline"]'))
      || (step.getAttribute('headline') || '').trim();
    const copy = text(step.querySelector(':scope > [slot="copy"]'))
      || (step.getAttribute('copy') || '').trim();
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title;
      textCell.push(h3);
    }
    if (copy) {
      const p = document.createElement('p');
      p.textContent = copy;
      textCell.push(p);
    }
    // Optional step CTA (none on find-jobs; empty modal anchors are ignored)
    const cta = Array.from(step.querySelectorAll(':scope > a[href]')).find((a) => text(a));
    if (cta) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', cta.getAttribute('href'));
      a.textContent = text(cta);
      p.appendChild(a);
      textCell.push(p);
    }
  });

  const cells = [[imageCell, textCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-steps', cells });
  element.replaceWith(block);
}
