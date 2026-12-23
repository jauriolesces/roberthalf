import { moveInstrumentation } from '../../scripts/scripts.js';

let blockCount = 0;

const BLOCK_CHILDREN = 'p, ul, ol, h1, h2, h3, h4, h5, h6, div, picture, table, pre';
const SHAPE_COUNT = 3;

function isMediaOnly(el) {
  return !!el.querySelector?.('picture') && el.textContent.trim() === '';
}

/**
 * EDS wraps a cell that starts with a picture in one <p>; unwrap such
 * paragraphs so description, label, list and CTA are separate siblings.
 */
function expandWrapper(el, text) {
  if (el.tagName !== 'P' || !el.querySelector(`:scope > :is(${BLOCK_CHILDREN})`)) return [el];
  moveInstrumentation(el, text);
  return [...el.children];
}

/** Decorative gradient squircles placed behind the photos (source accent collection). */
function addShapes(media) {
  for (let i = SHAPE_COUNT; i > 0; i -= 1) {
    const shape = document.createElement('span');
    shape.className = `tabs-media-right-shape tabs-media-right-shape-${i}`;
    shape.setAttribute('aria-hidden', 'true');
    media.prepend(shape);
  }
}

/** Split a panel's content into a text column and a media column. */
function splitPanel(panel) {
  const text = document.createElement('div');
  text.className = 'tabs-media-right-text';
  const media = document.createElement('div');
  media.className = 'tabs-media-right-media';

  const nodes = [...panel.children]
    .flatMap((cell) => (cell.tagName === 'DIV' && cell.children.length ? [...cell.children] : [cell]))
    .flatMap((el) => expandWrapper(el, text));
  nodes.forEach((el) => {
    if (el.tagName === 'PICTURE' || isMediaOnly(el)) {
      media.append(el);
    } else {
      el.querySelectorAll('picture').forEach((pic) => media.append(pic));
      text.append(el);
    }
  });

  panel.textContent = '';
  panel.append(text);
  if (media.children.length) {
    const count = media.children.length;
    [...media.children].forEach((item, i) => item.classList.add('tabs-media-right-image', `tabs-media-right-image-${i + 1}`));
    media.dataset.count = count;
    if (count === 3) addShapes(media);
    panel.append(media);
  } else {
    panel.classList.add('no-media');
  }
}

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Keep the selected tab fully visible inside the scrollable strip. */
function revealTab(tablist, button) {
  const listBox = tablist.getBoundingClientRect();
  const box = button.getBoundingClientRect();
  const start = box.left - listBox.left + tablist.scrollLeft;
  const end = start + box.width;
  let left = tablist.scrollLeft;
  if (start < left) left = start;
  else if (end > left + tablist.clientWidth) left = end - tablist.clientWidth;
  if (left !== tablist.scrollLeft) {
    tablist.scrollTo({ left, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
}

function selectTab(block, button) {
  block.querySelectorAll('.tabs-media-right-tab').forEach((btn) => {
    const active = btn === button;
    btn.setAttribute('aria-selected', active);
    btn.tabIndex = active ? 0 : -1;
    const panel = block.querySelector(`#${btn.getAttribute('aria-controls')}`);
    if (panel) panel.setAttribute('aria-hidden', !active);
  });
  revealTab(button.parentElement, button);
  block.dispatchEvent(new CustomEvent('tabs-media-right:select'));
}

/** Previous/next controls step the selected tab (source rhcl-scroll-controls). */
function buildNav(block, tablist) {
  const nav = document.createElement('div');
  nav.className = 'tabs-media-right-nav';
  const tabs = () => [...tablist.querySelectorAll('.tabs-media-right-tab')];
  const current = () => tabs().findIndex((btn) => btn.getAttribute('aria-selected') === 'true');
  const make = (dir, label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tabs-media-right-${dir}`;
    btn.setAttribute('aria-label', label);
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-disabled') === 'true') return;
      const all = tabs();
      const target = all[current() + (dir === 'prev' ? -1 : 1)];
      if (target) selectTab(block, target);
    });
    return btn;
  };
  const prev = make('prev', 'Previous tab');
  const next = make('next', 'Next tab');
  nav.append(prev, next);
  const update = () => {
    const idx = current();
    // aria-disabled (not disabled) keeps keyboard focus on the control at either end
    prev.setAttribute('aria-disabled', idx <= 0);
    next.setAttribute('aria-disabled', idx >= tabs().length - 1);
  };
  block.addEventListener('tabs-media-right:select', update);
  update();
  return nav;
}

/**
 * Tabs Media Right: one row per tab [tab label | panel content].
 * Panel text renders on the left and panel images on the right.
 * @param {Element} block
 */
export default function decorate(block) {
  blockCount += 1;
  const tablist = document.createElement('div');
  tablist.className = 'tabs-media-right-list';
  tablist.setAttribute('role', 'tablist');

  const panels = [];
  [...block.children].forEach((row) => {
    const [labelCell, ...rest] = [...row.children];
    const label = labelCell?.textContent.trim();
    if (!label || !rest.length) {
      row.remove();
      return;
    }
    const i = panels.length;
    const id = `tabs-media-right-${blockCount}-panel-${i + 1}`;

    const panel = document.createElement('div');
    panel.className = 'tabs-media-right-panel';
    moveInstrumentation(row, panel);
    rest.forEach((cell) => panel.append(cell));
    splitPanel(panel);
    panel.id = id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.setAttribute('aria-hidden', i !== 0);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tabs-media-right-tab';
    button.id = `tab-${id}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-selected', i === 0);
    button.tabIndex = i === 0 ? 0 : -1;
    button.textContent = label;
    button.addEventListener('click', () => selectTab(block, button));
    tablist.append(button);

    panels.push(panel);
    row.remove();
  });

  tablist.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...tablist.children];
    const idx = tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    e.preventDefault();
    tabs[next].focus();
    selectTab(block, tabs[next]);
  });

  const header = document.createElement('div');
  header.className = 'tabs-media-right-header';
  header.append(tablist);
  header.append(buildNav(block, tablist));

  block.textContent = '';
  block.append(header, ...panels);
}
