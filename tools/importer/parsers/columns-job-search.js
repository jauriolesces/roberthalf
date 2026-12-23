/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-job-search. Base: columns.
 * Source: https://www.roberthalf.com/us/en/find-jobs
 * Selector: .cmp-findjobsblock
 * Model: columns (no field hints for Columns blocks).
 * One row, two cells:
 *   [H1, intro paragraph, submit-label paragraph, "View all jobs" link paragraph |
 *    H2, paragraph, bullet list of stepper labels, CTA link paragraph]
 * The search form itself (inputs, autocomplete, redirect) is rendered by the
 * block JS; the label/link come from rhcl-search-bar attributes.
 */
function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

function linkPara(document, href, label, wrapTag) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.textContent = label;
  if (wrapTag) {
    const wrap = document.createElement(wrapTag);
    wrap.appendChild(a);
    p.appendChild(wrap);
  } else {
    p.appendChild(a);
  }
  return p;
}

export default function parse(element, { document }) {
  // ---- Search column ----
  const searchCell = [];
  const header = element.querySelector('.findjobsblock__header') || element;
  const group = header.querySelector('rhcl-content-group');
  const h1Text = text(header.querySelector('[slot="headline"], h1'))
    || ((group && group.getAttribute('headline')) || '').trim();
  if (h1Text) {
    const h1 = document.createElement('h1');
    h1.textContent = h1Text;
    searchCell.push(h1);
  }
  const introText = text(header.querySelector('[slot="copy"]'))
    || ((group && group.getAttribute('copy')) || '').trim();
  if (introText) {
    const p = document.createElement('p');
    p.textContent = introText;
    searchCell.push(p);
  }

  const searchBar = element.querySelector('rhcl-search-bar');
  const searchLabel = ((searchBar && searchBar.getAttribute('search-label')) || 'Search jobs').trim();
  const labelP = document.createElement('p');
  labelP.textContent = searchLabel;
  searchCell.push(labelP);

  const allLabel = ((searchBar && searchBar.getAttribute('secondary-cta-label')) || '').trim();
  const allHref = ((searchBar && searchBar.getAttribute('secondary-cta-destination')) || '').trim();
  if (allLabel && allHref) searchCell.push(linkPara(document, allHref, allLabel));

  // ---- Matches column ----
  const matchesCell = [];
  const matches = element.querySelector('.findjobsblock__matches') || element;
  const h2Text = text(matches.querySelector('[slot="headline"], h2'));
  if (h2Text) {
    const h2 = document.createElement('h2');
    h2.textContent = h2Text;
    matchesCell.push(h2);
  }
  const matchesCopy = text(matches.querySelector('[slot="copy"]'));
  if (matchesCopy) {
    const p = document.createElement('p');
    p.textContent = matchesCopy;
    matchesCell.push(p);
  }

  const steps = Array.from(matches.querySelectorAll('rhcl-stepper-item'))
    .map((item) => (item.getAttribute('label') || text(item)).trim())
    .filter(Boolean);
  if (steps.length) {
    const ul = document.createElement('ul');
    steps.forEach((label) => {
      const li = document.createElement('li');
      li.textContent = label;
      ul.appendChild(li);
    });
    matchesCell.push(ul);
  }

  const button = matches.querySelector('rhcl-button');
  const ctaSrc = (button && button.querySelector('a[href]')) || matches.querySelector('a[slot="link"][href]');
  const ctaHref = (ctaSrc && ctaSrc.getAttribute('href')) || (button && button.getAttribute('destination')) || '';
  const ctaLabel = text(ctaSrc) || ((button && button.getAttribute('label')) || '').trim();
  if (ctaHref && ctaLabel) {
    const variant = (button && button.getAttribute('variant')) || '';
    const wrap = variant === 'primary' ? 'strong' : (variant === 'secondary' ? 'em' : null);
    matchesCell.push(linkPara(document, ctaHref, ctaLabel, wrap));
  }

  const cells = [[searchCell, matchesCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-job-search', cells });
  element.replaceWith(block);
}
