/* eslint-disable */
/* global WebImporter */

/**
 * Parser for accordion-faq. Base: accordion.
 * Source: https://www.roberthalf.com/us/en/find-jobs
 * Selector: rhcl-block-qa
 * Model: container of accordion-faq-item: summary (text), text (richtext).
 * One row per rhcl-qa-question: [question text | answer rich text].
 * Answers are the <div slot="answer"> children (server HTML shape, restored from
 * shadow DOM by roberthalf-cleanup beforeTransform). As a fallback on a hydrated
 * live DOM, the rhcl-block-qa shadow root accordion items are read in order.
 * rhcl-typography -> <p>, rhcl-list-base/rhcl-list-item-base -> <ul>/<li>;
 * inline links and emphasis are kept.
 * The section heading (h2) is default content kept before the block.
 */
const LIST_TAGS = ['UL', 'OL', 'RHCL-LIST-BASE'];
const ITEM_TAGS = ['LI', 'RHCL-LIST-ITEM-BASE'];
const SKIP_TAGS = ['STYLE', 'SCRIPT', 'TEMPLATE', 'SLOT'];
const INLINE_KEEP = { STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', SUP: 'sup', SUB: 'sub' };
const BLOCKISH = 'p, div, ul, ol, rhcl-list-base, rhcl-typography, h1, h2, h3, h4, h5, h6, table';

function clean(s) {
  return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
}

/** Copy inline content (text, links, emphasis) from src into dest. */
function appendInline(document, src, dest) {
  src.childNodes.forEach((n) => {
    if (n.nodeType === 3) {
      const t = clean(n.textContent);
      if (t) dest.appendChild(document.createTextNode(t));
    } else if (n.nodeType === 1) {
      if (SKIP_TAGS.includes(n.tagName)) return;
      if (n.tagName === 'A' && n.getAttribute('href')) {
        const a = document.createElement('a');
        a.setAttribute('href', n.getAttribute('href'));
        a.textContent = clean(n.textContent).trim();
        if (a.textContent) dest.appendChild(a);
      } else if (n.tagName === 'BR') {
        dest.appendChild(document.createElement('br'));
      } else if (INLINE_KEEP[n.tagName]) {
        const el = document.createElement(INLINE_KEEP[n.tagName]);
        appendInline(document, n, el);
        if (el.textContent.trim()) dest.appendChild(el);
      } else {
        appendInline(document, n, dest);
      }
    }
  });
}

function trimEdges(el) {
  const first = el.firstChild;
  if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^\s+/, '');
  const last = el.lastChild;
  if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/\s+$/, '');
}

function makeList(document, listEl) {
  const ul = document.createElement(listEl.tagName === 'OL' ? 'ol' : 'ul');
  Array.from(listEl.querySelectorAll('*'))
    .filter((el) => ITEM_TAGS.includes(el.tagName))
    // outermost items only (hydrated rhcl-list-item-base may wrap an inner <li>)
    .filter((el) => {
      for (let p = el.parentElement; p && p !== listEl; p = p.parentElement) {
        if (ITEM_TAGS.includes(p.tagName)) return false;
      }
      return true;
    })
    .forEach((item) => {
      const li = document.createElement('li');
      appendInline(document, item, li);
      trimEdges(li);
      if (li.textContent.trim()) ul.appendChild(li);
    });
  return ul.children.length ? ul : null;
}

/** Convert answer markup into a flat list of <p>/<ul> nodes. */
function convertBlocks(document, node, out) {
  let pending = null;
  const flush = () => {
    if (pending) {
      trimEdges(pending);
      if (pending.textContent.trim()) out.push(pending);
      pending = null;
    }
  };
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) {
      if (!clean(n.textContent).trim()) return;
      pending = pending || document.createElement('p');
      pending.appendChild(document.createTextNode(clean(n.textContent)));
      return;
    }
    if (n.nodeType !== 1 || SKIP_TAGS.includes(n.tagName)) return;
    if (LIST_TAGS.includes(n.tagName)) {
      flush();
      const list = makeList(document, n);
      if (list) out.push(list);
    } else if (n.matches(BLOCKISH) && n.querySelector(BLOCKISH)) {
      flush();
      convertBlocks(document, n, out);
    } else if (n.matches(BLOCKISH)) {
      flush();
      const p = document.createElement('p');
      appendInline(document, n, p);
      trimEdges(p);
      if (p.textContent.trim()) out.push(p);
    } else {
      // inline element (a, span, strong...) at block level
      pending = pending || document.createElement('p');
      appendInline(document, { childNodes: [n] }, pending);
    }
  });
  flush();
}

export default function parse(element, { document }) {
  const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
  const headingText = (heading && heading.textContent.trim())
    || (element.getAttribute('headline') || element.getAttribute('component-title') || '').trim();
  if (headingText) {
    const h2 = document.createElement('h2');
    h2.textContent = headingText.replace(/\s+/g, ' ');
    element.before(h2);
  }

  // Shadow-root fallback (hydrated DOM without the cleanup transformer).
  const shadowContents = element.shadowRoot
    ? Array.from(element.shadowRoot.querySelectorAll('rhcl-accordion-item'))
      .map((item) => Array.from(item.querySelectorAll(':scope > [slot="content"]')))
    : [];

  const questions = Array.from(element.querySelectorAll(':scope > rhcl-qa-question'));
  const cells = [];

  questions.forEach((question, i) => {
    const qEl = question.querySelector(':scope > [slot="copy"], :scope > [slot="question"]');
    const qText = clean((qEl && qEl.textContent) || question.getAttribute('component-title')
      || question.getAttribute('question') || '').trim();

    const summaryFrag = document.createDocumentFragment();
    if (qText) {
      summaryFrag.appendChild(document.createComment(' field:summary '));
      summaryFrag.appendChild(document.createTextNode(qText));
    }

    let answers = Array.from(question.querySelectorAll(':scope > [slot="answer"]'));
    if (!answers.length && shadowContents[i]) answers = shadowContents[i];
    const nodes = [];
    answers.forEach((ans) => convertBlocks(document, { childNodes: [ans] }, nodes));
    if (!nodes.length) {
      const answerAttr = (question.getAttribute('answer') || '').trim();
      if (answerAttr) {
        const p = document.createElement('p');
        p.textContent = answerAttr;
        nodes.push(p);
      }
    }

    const textFrag = document.createDocumentFragment();
    if (nodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([summaryFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq', cells });
  element.replaceWith(block);
}
