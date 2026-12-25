/*
 * Header block
 * Reads all copy, links and images from the nav fragment (content/nav.plain.html)
 * and builds the header chrome (megamenu panels, search form, toggles) around it.
 *
 * Fragment contract (top-level sections, in order):
 *   1. brand   – logo link: full logo for dark backgrounds, full logo default,
 *               then (optional) compact monogram for dark backgrounds, monogram default
 *   2..n. nav  – one section per top-level item, led by <h2><a>label</a></h2>;
 *               then promo (img / text / CTA paragraphs), link groups (<h3> + <ul>),
 *               and after an <hr> the highlighted card group(s)
 *   search     – section with a paragraph link (label + search page) and quick links
 *   tools      – remaining sections (CTA links, e.g. "Sign in")
 */

import { fetchSiteFragment, restoreEscapedHeadingLinks } from '../../scripts/scripts.js';

// horizontal (desktop) layout from 900px; below that the hamburger menu is used,
// as on the source site, which collapses its nav at ~875px
const DESKTOP_MQ = window.matchMedia('(width >= 900px)');
// logo on dark, logo, monogram on dark, monogram (same order as the fragment's brand link)
const BRAND_LOGOS = ['rh-logo-dark-bg', 'rh-logo', 'rh-monogram-dark-bg', 'rh-monogram'];

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function svgIcon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('icon', `icon-${name}`);
  const paths = {
    search: ['M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Z', 'm16 16 5 5'],
    chevron: ['m6 9 6 6 6-6'],
  };
  (paths[name] || []).forEach((d) => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  });
  return svg;
}

/**
 * AEM author stores the nav page as components, which changes its shape: a linked heading
 * arrives as escaped text, and each <hr> starts a new section (one led by an <h3>).
 * Restores the fragment contract above so author and Edge Delivery render the same header.
 */
function normalizeNavFragment(body) {
  restoreEscapedHeadingLinks(body);
  let owner = null;
  [...body.children].filter((n) => n.tagName === 'DIV').forEach((section) => {
    const lead = section.firstElementChild?.tagName;
    if (lead === 'H2') {
      owner = section;
    } else if (lead === 'H3' && owner) {
      owner.append(document.createElement('hr'), ...section.children);
      section.remove();
    } else {
      owner = null;
    }
  });
}

/** Fetches the nav fragment (see getFragmentPaths for the lookup order). */
async function fetchNavFragment() {
  const resp = await fetchSiteFragment('nav');
  if (!resp) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // resolve relative image paths against the fragment location, not the page
  doc.querySelectorAll('img[src]').forEach((img) => {
    img.src = new URL(img.getAttribute('src'), resp.url).pathname;
  });
  normalizeNavFragment(doc.body);
  return doc.body;
}

function isLinkOnlyParagraph(node) {
  if (node.tagName !== 'P') return false;
  const link = node.querySelector('a');
  return !!link && node.textContent.trim() === link.textContent.trim() && !node.querySelector('img');
}

/** wraps text that follows a <br> inside a list item into a description span */
function decorateDescriptions(list) {
  list.querySelectorAll(':scope > li').forEach((li) => {
    const br = li.querySelector(':scope > br');
    if (!br) return;
    const desc = el('span', 'nav-link-description');
    while (br.nextSibling) desc.append(br.nextSibling);
    br.remove();
    if (desc.textContent.trim()) li.append(desc);
  });
}

function buildPromo(nodes) {
  const promo = el('div', 'nav-panel-promo');
  nodes.forEach((node) => {
    if (node.tagName === 'P' && node.querySelector('img') && !node.textContent.trim()) {
      const media = el('div', 'nav-promo-media');
      media.append(el('span', 'nav-promo-shape nav-promo-shape-fill', { 'aria-hidden': 'true' }));
      media.append(el('span', 'nav-promo-shape nav-promo-shape-outline', { 'aria-hidden': 'true' }));
      const frame = el('span', 'nav-promo-image');
      const promoImages = [...node.querySelectorAll('img')];
      // only revealed when a menu opens: never compete with the page's own images
      promoImages.forEach((img) => {
        img.loading = 'lazy';
        img.setAttribute('fetchpriority', 'low');
      });
      frame.append(...promoImages);
      media.append(frame);
      promo.append(media);
    } else if (isLinkOnlyParagraph(node)) {
      node.classList.add('nav-promo-cta');
      node.querySelector('a').classList.add('button');
      promo.append(node);
    } else {
      node.classList.add('nav-promo-text');
      promo.append(node);
    }
  });
  return promo;
}

/** groups <h3> + <ul> sequences into .nav-group containers */
function buildGroups(nodes, className) {
  const wrap = el('div', className);
  let group = null;
  nodes.forEach((node) => {
    if (node.tagName === 'H3' || !group) {
      group = el('div', 'nav-group');
      wrap.append(group);
    }
    if (node.tagName === 'H3') node.classList.add('nav-group-title');
    if (node.tagName === 'UL') {
      node.classList.add('nav-group-list');
      decorateDescriptions(node);
    }
    group.append(node);
    if (node.tagName === 'UL') group = null;
  });
  return wrap;
}

function buildPanel(section, index) {
  const nodes = [...section.children].slice(1);
  const promoNodes = [];
  const groupNodes = [];
  const cardNodes = [];
  let target = promoNodes;
  nodes.forEach((node) => {
    if (node.tagName === 'HR') {
      target = cardNodes;
      return;
    }
    if (target === promoNodes && (node.tagName === 'H3' || node.tagName === 'UL')) target = groupNodes;
    target.push(node);
  });

  const panel = el('div', 'nav-panel', { id: `nav-panel-${index}`, role: 'region' });
  const inner = el('div', 'nav-panel-inner');
  if (promoNodes.length) inner.append(buildPromo(promoNodes));
  if (groupNodes.length) inner.append(buildGroups(groupNodes, 'nav-panel-groups'));
  if (cardNodes.length) {
    const card = el('div', 'nav-panel-card');
    card.append(buildGroups(cardNodes, 'nav-panel-card-inner'));
    inner.append(card);
  }
  if (!groupNodes.length && cardNodes.length) panel.classList.add('nav-panel-wide-card');
  if (groupNodes.length && !cardNodes.length) panel.classList.add('nav-panel-wide-groups');
  panel.append(inner);
  return panel;
}

function buildNavItem(section, index) {
  const heading = section.firstElementChild;
  const link = heading.querySelector('a');
  const label = heading.textContent.trim();
  const li = el('li', 'nav-item');
  let trigger = link;
  if (link) {
    link.classList.add('nav-link');
  } else {
    trigger = el('span', 'nav-link');
    trigger.textContent = label;
  }
  li.append(trigger);
  if (section.children.length > 1) {
    li.classList.add('nav-item-has-panel');
    const toggle = el('button', 'nav-toggle', {
      type: 'button',
      'aria-expanded': 'false',
      'aria-controls': `nav-panel-${index}`,
      'aria-label': `Open the ${label} navigation menu`,
    });
    toggle.append(svgIcon('chevron'));
    li.append(toggle, buildPanel(section, index));
  }
  return li;
}

function encodeQuery(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
}

function buildSearch(section) {
  const labelLink = section.querySelector('p a');
  const label = labelLink ? labelLink.textContent.trim() : 'Search';
  const action = labelLink ? new URL(labelLink.getAttribute('href'), window.location.href) : null;
  const paramName = action && [...action.searchParams.keys()][0] ? [...action.searchParams.keys()][0] : 'q';

  const search = el('div', 'nav-search', { role: 'dialog', 'aria-label': label, hidden: '' });
  const form = el('form', 'nav-search-form', { role: 'search' });
  if (action) form.action = action.pathname;
  form.method = 'get';

  const field = el('div', 'nav-search-field');
  const inputId = 'nav-search-input';
  const fieldLabel = el('label', 'nav-search-label', { for: inputId });
  fieldLabel.textContent = label;
  const input = el('input', 'nav-search-input', {
    id: inputId, type: 'search', name: paramName, autocomplete: 'off',
  });
  const icon = svgIcon('search');
  icon.classList.add('nav-search-field-icon');
  field.append(icon, input, fieldLabel);

  const dropdown = el('div', 'nav-search-dropdown');
  [...section.children].filter((n) => n !== labelLink?.closest('p')).forEach((n) => dropdown.append(n));
  const title = dropdown.querySelector('h3');
  if (title) title.classList.add('nav-search-dropdown-title');
  const list = dropdown.querySelector('ul');
  if (list) list.classList.add('nav-search-quick-links');
  field.append(dropdown);

  const submit = el('button', 'nav-search-submit', { type: 'submit', 'aria-label': label });
  submit.append(svgIcon('search'));
  form.append(field, submit);
  search.append(form);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || !action) return;
    const target = new URL(action.pathname, window.location.origin);
    // the search page expects the query base64-encoded (UTF-8) in its parameter
    target.searchParams.set(paramName, encodeQuery(q));
    window.location.href = target.href;
  });

  return { search, input, label };
}

function setPanel(li, open) {
  const toggle = li.querySelector(':scope > .nav-toggle');
  li.classList.toggle('is-open', open);
  if (toggle) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    const label = li.querySelector(':scope > .nav-link').textContent.trim();
    toggle.setAttribute('aria-label', `${open ? 'Close' : 'Open'} the ${label} navigation menu`);
  }
}

export default async function decorate(block) {
  const fragment = await fetchNavFragment();
  if (!fragment) return;
  const sections = [...fragment.children].filter((n) => n.tagName === 'DIV');
  if (!sections.length) return;

  const brandSection = sections[0];
  const navSections = sections.filter((s, i) => i > 0 && s.firstElementChild?.tagName === 'H2');
  const others = sections.filter((s, i) => i > 0 && !navSections.includes(s));
  const searchSection = others.find((s) => s.querySelector('ul') && s.querySelector('p a'));
  const toolSections = others.filter((s) => s !== searchSection);

  block.textContent = '';
  const wrapper = el('div', 'nav-wrapper');
  const nav = el('nav', 'nav-bar', { id: 'nav', 'aria-label': 'Main navigation' });

  // brand
  const brand = el('div', 'nav-brand');
  const brandLink = brandSection.querySelector('a') || brandSection;
  if (brandLink.tagName === 'A' && !brandLink.querySelector('img')) {
    // AEM author drops images placed inside a link: fall back to the bundled logo files
    brandLink.setAttribute('aria-label', 'Robert Half home');
    brandLink.replaceChildren(...BRAND_LOGOS.map((name) => el('img', '', {
      src: `${window.hlx.codeBasePath}/icons/${name}.svg`, alt: '',
    })));
  }
  const logos = [...brandLink.querySelectorAll('img')];
  ['nav-logo-on-dark', 'nav-logo-default', 'nav-monogram-on-dark', 'nav-monogram-default']
    .forEach((cls, i) => logos[i]?.classList.add(cls));
  logos.forEach((img) => {
    img.loading = 'eager';
    // intrinsic ratios: logo 204x28, monogram 65x44 (reserves space, no layout shift)
    const monogram = img.className.includes('monogram');
    img.width = monogram ? 35 : 146;
    img.height = monogram ? 24 : 20;
  });
  brandLink.classList?.add('nav-brand-link');
  brand.append(brandLink);

  // primary navigation
  const sectionsWrap = el('div', 'nav-sections');
  const list = el('ul', 'nav-list');
  navSections.forEach((s, i) => list.append(buildNavItem(s, i)));
  sectionsWrap.append(list);

  // tools: search toggle + CTA links
  const tools = el('div', 'nav-tools');
  let searchParts = null;
  if (searchSection) {
    searchParts = buildSearch(searchSection);
    const searchButton = el('button', 'nav-search-button', {
      type: 'button', 'aria-label': searchParts.label, 'aria-expanded': 'false',
    });
    searchButton.append(svgIcon('search'));
    tools.append(searchButton);
  }
  toolSections.forEach((s) => {
    s.querySelectorAll('a').forEach((a) => {
      a.classList.add('nav-tool-link');
      tools.append(a);
    });
  });

  // hamburger and sub-menu back button (only shown below the desktop breakpoint)
  const hamburger = el('button', 'nav-hamburger', {
    type: 'button', 'aria-controls': 'nav', 'aria-expanded': 'false', 'aria-label': 'Open navigation',
  });
  hamburger.append(el('span', 'nav-hamburger-icon', { 'aria-hidden': 'true' }));
  const backButton = el('button', 'nav-back', { type: 'button', 'aria-label': 'Back to main menu' });
  backButton.append(svgIcon('chevron'));

  // on narrow viewports the CTA links (e.g. "Sign in") sit at the end of the menu
  const mobileTools = el('div', 'nav-mobile-tools');
  sectionsWrap.append(mobileTools);
  const toolLinks = [...tools.querySelectorAll('.nav-tool-link')];
  const placeToolLinks = () => {
    (DESKTOP_MQ.matches ? tools : mobileTools).append(...toolLinks);
  };
  placeToolLinks();

  nav.append(backButton, brand, sectionsWrap, tools, hamburger);
  wrapper.append(nav);
  if (searchParts) {
    wrapper.append(searchParts.search, el('div', 'nav-search-backdrop', { 'aria-hidden': 'true' }));
  }
  block.append(wrapper);

  // ---------- state ----------
  const items = [...list.querySelectorAll(':scope > .nav-item-has-panel')];
  const firstSection = document.querySelector('main > div:first-child');
  const hasHero = !!firstSection?.querySelector('[class*="hero"]');
  wrapper.classList.toggle('has-hero', hasHero);

  const updateSolid = () => {
    const open = items.some((li) => li.classList.contains('is-open'))
      || wrapper.classList.contains('search-open')
      || nav.classList.contains('menu-open')
      || (DESKTOP_MQ.matches && wrapper.classList.contains('tools-hover'));
    const scrolled = window.scrollY > 0;
    wrapper.classList.toggle('is-scrolled', scrolled);
    wrapper.classList.toggle('is-solid', open || scrolled || !hasHero);
  };

  const closeAll = (except) => {
    items.forEach((li) => { if (li !== except) setPanel(li, false); });
    updateSolid();
  };

  items.forEach((li) => {
    li.addEventListener('mouseenter', () => {
      if (!DESKTOP_MQ.matches) return;
      closeAll(li);
      if (!li.classList.contains('is-open')) li.dataset.openedBy = 'hover';
      setPanel(li, true);
      updateSolid();
    });
    li.addEventListener('mouseleave', () => {
      if (!DESKTOP_MQ.matches) return;
      setPanel(li, false);
      updateSolid();
    });
    li.querySelector(':scope > .nav-toggle').addEventListener('click', () => {
      if (!DESKTOP_MQ.matches) {
        // narrow viewports: the chevron opens the item's sub-menu view
        closeAll(li);
        setPanel(li, true);
        nav.classList.add('submenu-open');
        backButton.focus();
        return;
      }
      // a panel opened by hover is pinned by the click; a second click closes it
      const open = !li.classList.contains('is-open') || li.dataset.openedBy !== 'click';
      closeAll(li);
      setPanel(li, open);
      li.dataset.openedBy = open ? 'click' : '';
      updateSolid();
    });
  });

  // search open/close
  const searchButton = tools.querySelector('.nav-search-button');
  const setSearch = (open) => {
    if (!searchParts) return;
    wrapper.classList.toggle('search-open', open);
    searchParts.search.hidden = !open;
    searchButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      closeAll();
      searchParts.input.focus();
    }
    updateSolid();
  };
  if (searchButton) {
    searchButton.addEventListener('click', () => setSearch(!wrapper.classList.contains('search-open')));
    wrapper.querySelector('.nav-search-backdrop').addEventListener('click', () => setSearch(false));
  }

  // hamburger (narrow viewports)
  const closeSubmenu = () => {
    const openItem = items.find((li) => li.classList.contains('is-open'));
    nav.classList.remove('submenu-open');
    closeAll();
    return openItem;
  };
  const setMenu = (open) => {
    nav.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hamburger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('nav-menu-open', open);
    if (!open) closeSubmenu();
    updateSolid();
  };
  hamburger.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
  backButton.addEventListener('click', () => {
    const openItem = closeSubmenu();
    openItem?.querySelector(':scope > .nav-toggle').focus();
  });

  // global dismissal
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (wrapper.classList.contains('search-open')) {
      setSearch(false);
      searchButton.focus();
      return;
    }
    if (nav.classList.contains('submenu-open')) {
      backButton.click();
      return;
    }
    const openItem = items.find((li) => li.classList.contains('is-open'));
    if (openItem) {
      setPanel(openItem, false);
      updateSolid();
      openItem.querySelector(':scope > .nav-toggle').focus();
    } else if (nav.classList.contains('menu-open')) {
      setMenu(false);
      hamburger.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!DESKTOP_MQ.matches || block.contains(e.target)) return;
    closeAll();
  });
  nav.addEventListener('focusout', (e) => {
    if (!DESKTOP_MQ.matches) return;
    const li = e.target.closest('.nav-item-has-panel');
    if (li && !li.contains(e.relatedTarget)) {
      setPanel(li, false);
      updateSolid();
    }
  });

  // reset state when crossing the desktop breakpoint
  DESKTOP_MQ.addEventListener('change', () => {
    setMenu(false);
    setSearch(false);
    closeAll();
    placeToolLinks();
  });

  // hovering the tools area switches the bar to its solid appearance (as on the source)
  tools.addEventListener('mouseenter', () => {
    wrapper.classList.add('tools-hover');
    updateSolid();
  });
  tools.addEventListener('mouseleave', () => {
    wrapper.classList.remove('tools-hover');
    updateSolid();
  });
  window.addEventListener('scroll', updateSolid, { passive: true });
  updateSolid();
}
