/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-media-right. Base: tabs.
 * Source: https://www.roberthalf.com/us/en
 * Selector: rhcl-block-tabbed-content
 * Model: container of tabs-media-right-item: title (text),
 *   content_image / content_image2 / content_image3 (reference, +Alt collapsed),
 *   content_richtext (richtext). The content_* fields share one cell.
 * One row per rhcl-tab-item: [tab label | squircle images + panel richtext].
 * The block heading (h2) is default content and is kept before the block.
 * The trailing mobile-only CTA (slot="cta-mobile") duplicates the first tab's
 * CTA and is not carried over.
 */
const IMAGE_FIELDS = ['content_image', 'content_image2', 'content_image3'];

export default function parse(element, { document }) {
  const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
  const headingText = (heading && heading.textContent.trim()) || (element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText;
    element.before(h2);
  }

  const items = Array.from(element.querySelectorAll('rhcl-tab-item'));
  const cells = [];

  items.forEach((item) => {
    // Tab label: attribute first, then slotted label span (the Legal tab also
    // has a legal-copy span, which must not be picked as the label).
    const labelEl = item.querySelector(':scope > span[slot="label"]')
      || Array.from(item.querySelectorAll(':scope > span')).find((s) => !s.className && s.getAttribute('slot') !== 'legal-copy');
    const label = (item.getAttribute('label') || '').trim() || (labelEl ? labelEl.textContent.trim() : '');

    const titleFrag = document.createDocumentFragment();
    if (label) {
      titleFrag.appendChild(document.createComment(' field:title '));
      titleFrag.appendChild(document.createTextNode(label));
    }

    const contentFrag = document.createDocumentFragment();

    // Images (up to three squircle accents)
    const imgs = Array.from(item.querySelectorAll('img')).filter((img) => img.getAttribute('src'));
    imgs.slice(0, IMAGE_FIELDS.length).forEach((srcImg, i) => {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      contentFrag.appendChild(document.createComment(` field:${IMAGE_FIELDS[i]} `));
      contentFrag.appendChild(img);
    });

    // Panel richtext
    const rich = [];
    const copyEl = item.querySelector(':scope > [slot="copy"], :scope > rhcl-typography');
    if (copyEl && copyEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = copyEl.textContent.trim();
      rich.push(p);
    }

    const list = item.querySelector('rhcl-content-list');
    if (list) {
      const listHeadline = (list.getAttribute('headline') || list.getAttribute('component-title') || '').trim();
      if (listHeadline) {
        const p = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = listHeadline;
        p.appendChild(strong);
        rich.push(p);
      }
      const links = Array.from(list.querySelectorAll('rhcl-content-list-item a[href], a[href]'))
        .filter((a, i, arr) => arr.indexOf(a) === i && a.textContent.trim());
      if (links.length) {
        const ul = document.createElement('ul');
        links.forEach((src) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.setAttribute('href', src.getAttribute('href'));
          a.textContent = src.textContent.trim();
          li.appendChild(a);
          ul.appendChild(li);
        });
        rich.push(ul);
      }
    }

    const cta = item.querySelector(':scope > a[slot="cta"]')
      || Array.from(item.querySelectorAll(':scope > a[href]')).find((a) => a.textContent.trim());
    if (cta) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', cta.getAttribute('href'));
      a.textContent = cta.textContent.trim();
      p.appendChild(a);
      rich.push(p);
    }

    const legal = item.querySelector(':scope > [slot="legal-copy"], :scope > span.rhcl-typography--quote2');
    if (legal && legal.textContent.trim()) {
      const p = document.createElement('p');
      const em = document.createElement('em');
      em.textContent = legal.textContent.trim();
      p.appendChild(em);
      rich.push(p);
    }

    if (rich.length) {
      contentFrag.appendChild(document.createComment(' field:content_richtext '));
      rich.forEach((n) => contentFrag.appendChild(n));
    }

    cells.push([titleFrag, contentFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-media-right', cells });
  element.replaceWith(block);
}
