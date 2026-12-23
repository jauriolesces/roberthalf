import { moveInstrumentation } from '../../scripts/scripts.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Thin chevron drawn on a 32px box (source: light-weight chevron icon, 24px glyph).
 * It points down; CSS flips it vertically when the item is open.
 * @returns {SVGSVGElement}
 */
function createChevron() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('width', '32');
  svg.setAttribute('height', '32');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M6.75 12.75 16 22l9.25-9.25');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

let blockCount = 0;

/**
 * Accordion FAQ (source: rhcl-block-qa variant collapsible).
 * One row per item: [question | answer rich text].
 * Native <details>/<summary> gives keyboard support (Enter/Space) and the
 * expanded state; aria-expanded mirrors it for older assistive tech.
 * Like the source, only one item is open at a time (native `name` grouping,
 * with a toggle-handler fallback for browsers without exclusive details).
 * Open/close switches instantly, as on the source (no panel animation).
 * @param {Element} block
 */
export default function decorate(block) {
  blockCount += 1;
  const groupName = `accordion-faq-${blockCount}`;
  const items = [];

  [...block.children].forEach((row) => {
    const [label, body] = row.children;
    if (!label || !label.textContent.trim()) {
      row.remove();
      return;
    }

    const summary = document.createElement('summary');
    summary.className = 'accordion-faq-item-label';
    moveInstrumentation(label, summary);

    const heading = document.createElement('span');
    heading.className = 'accordion-faq-item-heading';

    const question = document.createElement('span');
    question.className = 'accordion-faq-item-question';
    // a single wrapping paragraph is flattened so the summary holds phrasing content
    const only = label.children.length === 1 ? label.firstElementChild : null;
    question.append(...(only?.tagName === 'P' ? only.childNodes : label.childNodes));

    const chevron = document.createElement('span');
    chevron.className = 'accordion-faq-item-icon';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.append(createChevron());

    heading.append(question, chevron);
    summary.append(heading);
    summary.setAttribute('aria-expanded', 'false');

    const panel = body || document.createElement('div');
    panel.className = 'accordion-faq-item-body';

    const details = document.createElement('details');
    details.className = 'accordion-faq-item';
    details.setAttribute('name', groupName);
    moveInstrumentation(row, details);
    details.append(summary, panel);
    items.push(details);
    row.replaceWith(details);
  });

  block.addEventListener('toggle', (event) => {
    const details = event.target;
    if (!(details instanceof HTMLDetailsElement) || !items.includes(details)) return;
    details.querySelector(':scope > summary')
      ?.setAttribute('aria-expanded', details.open ? 'true' : 'false');
    if (details.open) {
      items.forEach((other) => {
        if (other !== details && other.open) other.open = false;
      });
    }
  }, true);
}
