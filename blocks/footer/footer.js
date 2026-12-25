/*
 * Footer block.
 *
 * All copy, links and media come from the footer fragment
 * (content/footer.plain.html locally, /footer.plain.html on DA/EDS).
 * The fragment is a flat list of section <div>s, in this order:
 *   1. link columns  - repeated heading + list of links
 *   2. brand         - logo image wrapped in a link
 *   3. social        - list of icon links
 *   4. legal         - list of legal links, then paragraphs for the copyright line
 *   5. locale        - current region, trigger label, then (from the first heading on)
 *                      the region drawer: title, intro, current region, list of
 *                      countries (flag + name + nested list of language links)
 *   6. back to top   - label for the floating back-to-top control
 * This file only builds layout shells and controls around that content.
 */

import { fetchSiteFragment } from '../../scripts/scripts.js';

const BACK_TO_TOP_THRESHOLD_PX = 1500;
const CONSENT_SETTINGS_HASH = '#cookie-settings';
const DESKTOP_MEDIA = '(width >= 900px)';

/**
 * Fetches the footer fragment (see getFragmentPaths for the lookup order).
 * @returns {Promise<HTMLElement[]>} top-level section divs
 */
async function fetchFooterSections() {
  const resp = await fetchSiteFragment('footer');
  if (!resp) return [];
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('img[src]').forEach((img) => {
    img.setAttribute('src', new URL(img.getAttribute('src'), resp.url).href);
    img.setAttribute('loading', 'lazy');
  });
  return [...doc.body.children].filter((el) => el.tagName === 'DIV');
}

function createElement(tag, className, children = []) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  children.filter(Boolean).forEach((child) => el.append(child));
  return el;
}

/**
 * Splits a section into groups, each starting at a heading.
 * @param {HTMLElement} section
 * @returns {HTMLElement[][]}
 */
function groupByHeading(section) {
  const groups = [];
  [...section.children].forEach((child) => {
    if (/^H[1-6]$/.test(child.tagName) || !groups.length) groups.push([]);
    groups[groups.length - 1].push(child);
  });
  return groups;
}

/**
 * Link columns: static columns on desktop, single-open accordion on mobile.
 * The heading text is moved into a toggle button; on desktop the button is disabled.
 */
function buildLinkColumns(section) {
  const columns = createElement('div', 'footer-columns');
  const desktop = window.matchMedia(DESKTOP_MEDIA);
  const toggles = [];
  const setOpen = (toggle, open) => {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.closest('.footer-column').classList.toggle('is-open', open);
  };

  groupByHeading(section).forEach((group, index) => {
    const column = createElement('div', 'footer-column', group);
    const heading = group.find((el) => /^H[1-6]$/.test(el.tagName));
    const list = group.find((el) => el.tagName === 'UL');
    if (heading && list) {
      const panelId = `footer-column-panel-${index}`;
      list.id = panelId;
      const toggle = createElement('button', 'footer-column-toggle', [
        createElement('span', 'footer-column-title', [...heading.childNodes]),
        createElement('span', 'footer-column-chevron'),
      ]);
      toggle.type = 'button';
      toggle.setAttribute('aria-controls', panelId);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggles.forEach((other) => setOpen(other, false));
        setOpen(toggle, open);
      });
      heading.append(toggle);
      toggles.push(toggle);
    }
    columns.append(column);
  });

  const syncMode = () => {
    toggles.forEach((toggle) => {
      toggle.disabled = desktop.matches;
      if (desktop.matches) setOpen(toggle, false);
    });
  };
  desktop.addEventListener('change', syncMode);
  syncMode();
  return columns;
}

function buildBrand(section) {
  const link = section.querySelector('a');
  if (!link) return null;
  if (!link.querySelector('img')) {
    // AEM author drops images placed inside a link: fall back to the bundled monogram
    const img = createElement('img');
    img.src = `${window.hlx.codeBasePath}/icons/footer-rh-monogram.svg`;
    img.alt = link.textContent.trim() || 'Robert Half';
    img.width = 47;
    img.height = 32;
    img.loading = 'lazy';
    link.replaceChildren(img);
  }
  link.classList.add('footer-brand-link');
  return createElement('div', 'footer-brand', [link]);
}

function buildSocial(section) {
  const list = section.querySelector('ul');
  if (!list) return null;
  list.classList.add('footer-social-list');
  list.querySelectorAll('a').forEach((a) => {
    const img = a.querySelector('img');
    if (!a.getAttribute('aria-label') && img && img.alt) a.setAttribute('aria-label', img.alt);
  });
  return createElement('div', 'footer-social', [list]);
}

function openConsentSettings(event) {
  event.preventDefault();
  if (window.OneTrust && typeof window.OneTrust.ToggleInfoDisplay === 'function') {
    window.OneTrust.ToggleInfoDisplay();
  }
}

function buildLegal(section) {
  const menu = section.querySelector('ul');
  if (menu) menu.classList.add('footer-legal-menu');
  const paragraphs = [...section.querySelectorAll(':scope > p')];
  const copyright = createElement('div', 'footer-copyright');
  paragraphs.forEach((p, i) => {
    p.classList.add(i === 0 ? 'footer-copyright-year' : 'footer-copyright-text');
    copyright.append(p);
  });
  copyright.querySelectorAll(`a[href="${CONSENT_SETTINGS_HASH}"]`).forEach((a) => {
    // OneTrust binds to this class when the consent manager is present
    a.classList.add('ot-sdk-show-settings');
    a.addEventListener('click', openConsentSettings);
  });
  return createElement('div', 'footer-legal', [menu, copyright]);
}

function buildCountryItem(li) {
  const languages = li.querySelector('ul');
  const summary = createElement('summary', 'footer-region-country');
  [...li.childNodes].forEach((node) => {
    if (node !== languages) summary.append(node);
  });
  const label = summary.textContent.trim();
  const name = createElement('span', 'footer-region-country-name');
  name.textContent = label;
  [...summary.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) node.remove();
  });
  summary.append(name, createElement('span', 'footer-region-chevron'));
  if (languages) languages.classList.add('footer-region-languages');
  const details = createElement('details', 'footer-region-item', [summary, languages]);
  li.replaceChildren(details);
  return li;
}

function buildRegionDrawer(drawerNodes, drawerId) {
  const [title, ...body] = drawerNodes;
  const dialog = createElement('dialog', 'footer-region-drawer');
  dialog.id = drawerId;
  title.id = `${drawerId}-title`;
  title.classList.add('footer-region-title');
  dialog.setAttribute('aria-labelledby', title.id);

  const close = createElement('button', 'footer-region-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', () => dialog.close());

  const content = createElement('div', 'footer-region-body');
  body.forEach((node) => {
    if (node.tagName === 'UL') {
      node.classList.add('footer-region-countries');
      [...node.children].forEach(buildCountryItem);
    } else if (node.querySelector('img')) {
      node.classList.add('footer-region-current');
    } else {
      node.classList.add('footer-region-intro');
    }
    content.append(node);
  });

  dialog.append(createElement('div', 'footer-region-header', [title, close]), content);
  // close when the dimmed backdrop (outside the panel) is clicked
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right
      && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) dialog.close();
  });
  return dialog;
}

function buildLocale(section, drawerId) {
  const [intro, ...rest] = groupByHeading(section);
  const hasHeadingFirst = intro.length && /^H[1-6]$/.test(intro[0].tagName);
  const footerNodes = hasHeadingFirst ? [] : intro;
  const drawerNodes = hasHeadingFirst ? [intro, ...rest].flat() : rest.flat();
  const triggerSource = footerNodes.length > 1 ? footerNodes.pop() : null;

  const locale = createElement('div', 'footer-locale');
  footerNodes.forEach((node) => {
    node.classList.add('footer-locale-current');
    locale.append(node);
  });
  if (!triggerSource || !drawerNodes.length) return { locale, dialog: null };

  const dialog = buildRegionDrawer(drawerNodes, drawerId);
  const trigger = createElement('button', 'footer-locale-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', drawerId);
  trigger.setAttribute('aria-expanded', 'false');
  const label = triggerSource.textContent.trim();
  trigger.setAttribute('aria-label', label);
  trigger.append(
    createElement('span', 'footer-locale-trigger-label', [label]),
    createElement('span', 'footer-locale-trigger-icon'),
  );
  trigger.addEventListener('click', () => {
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
  });
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  });
  locale.append(trigger);
  return { locale, dialog };
}

function buildBackToTop(section) {
  const label = section.textContent.trim();
  if (!label) return null;
  const button = createElement('button', 'footer-back-to-top', [
    createElement('span', 'footer-back-to-top-icon'),
    createElement('span', 'footer-back-to-top-label', [label]),
  ]);
  button.type = 'button';
  button.hidden = true;
  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  let ticking = false;
  const update = () => {
    button.hidden = window.scrollY <= BACK_TO_TOP_THRESHOLD_PX;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
  return button;
}

function wrapBand(className, children) {
  return createElement('div', className, [createElement('div', 'footer-inner', children)]);
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const sections = await fetchFooterSections();
  const [links, brand, social, legal, localeSection, backToTop] = sections;

  const drawerId = 'footer-region-drawer';
  const { locale, dialog } = localeSection
    ? buildLocale(localeSection, drawerId)
    : { locale: null, dialog: null };

  const bottomRow = createElement('div', 'footer-bottom', [
    legal ? buildLegal(legal) : null,
    locale,
  ]);

  const container = createElement('div', 'footer-container', [
    links ? wrapBand('footer-upper', [buildLinkColumns(links)]) : null,
    wrapBand('footer-lower', [
      brand ? buildBrand(brand) : null,
      social ? buildSocial(social) : null,
      bottomRow,
    ]),
    dialog,
    backToTop ? buildBackToTop(backToTop) : null,
  ]);

  block.replaceChildren(container);
}
