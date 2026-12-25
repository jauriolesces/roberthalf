import { cellChildren, moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Columns Job Search (source: cmp-findjobsblock + rhcl-search-bar variant job-search).
 * Row 1: [search column: heading, intro, button-label paragraph, "View all jobs" link |
 *         matches column: heading, copy, list of steps, CTA link]
 *
 * The job search form is rendered here. On submit it redirects to
 * DESTINATION (source search-destination), where the base path is taken from
 * the authored "View all jobs" link when that link points at a jobs listing.
 */
const CONFIG = {
  destination: '/us/en/jobs/:location/:title',
  // the source uses "all" as the location segment when only a title is given
  anyLocation: 'all',
  buttonLabel: 'Search jobs',
  // visible floating labels (source rhcl-mwc-text-field labels)
  keyword: { label: 'Job Title, Skills, or Keywords' },
  location: { label: 'City, State, or Zip Code' },
  autocomplete: {
    endpoint: 'https://gen.api.roberthalfonline.com/auto-complete-aem/search?country=us&language=en&max-result=:maxResults&search-term=:value',
    maxResults: 8,
    minChars: 2,
    debounceMs: 250,
  },
};

let blockCount = 0;

/**
 * Lowercase URL slug: "Boston, MA" -> "boston-ma".
 * @param {string} value
 */
export function slugify(value) {
  return (value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Builds the search redirect URL.
 * title + location -> base/location/title; title only -> base/all/title;
 * location only -> base/location; neither -> base.
 * @param {string} template e.g. /us/en/jobs/:location/:title
 * @param {string} title
 * @param {string} location
 */
export function buildSearchUrl(template, title, location) {
  const t = slugify(title);
  const l = slugify(location);
  const base = template.split('/:')[0] || '/';
  if (!t && !l) return base;
  const path = template
    .replace(':location', l || (t ? CONFIG.anyLocation : ''))
    .replace(':title', t)
    .replace(/\/+$/, '');
  return path || base;
}

/** Destination template, based on the authored "View all jobs" link when present. */
function resolveDestination(links) {
  const listing = links
    .map((a) => {
      try {
        return new URL(a.href, window.location.href);
      } catch {
        return null;
      }
    })
    .find((url) => url && url.origin === window.location.origin && /\/jobs\/?$/.test(url.pathname));
  if (!listing) return CONFIG.destination;
  return `${listing.pathname.replace(/\/$/, '')}/:location/:title`;
}

function isLinkOnly(el) {
  if (el.tagName !== 'P') return false;
  const links = [...el.querySelectorAll('a[href]')];
  if (!links.length) return false;
  return el.textContent.trim() === links.map((a) => a.textContent).join('').trim();
}

/**
 * Text field with a visible floating label (the leading icon is drawn by CSS).
 * The label follows the input so CSS can float it on focus or when filled
 * (`:placeholder-shown` needs a non-empty placeholder, hence the single space).
 */
function createField(id, name, { label }) {
  const field = document.createElement('div');
  field.className = `columns-job-search-field columns-job-search-field-${name}`;

  const input = document.createElement('input');
  input.type = 'text';
  input.id = id;
  input.name = name;
  input.placeholder = ' ';
  input.autocomplete = 'off';
  input.spellcheck = false;

  const labelEl = document.createElement('label');
  labelEl.className = 'columns-job-search-label';
  labelEl.htmlFor = id;
  labelEl.textContent = label;

  field.append(input, labelEl);
  return { field, input };
}

/**
 * Location suggestions as an ARIA 1.2 combobox with a listbox popup.
 * Network or CORS failures leave the field as a plain text input.
 */
function enableAutocomplete(field, input, idBase) {
  const {
    endpoint, maxResults, minChars, debounceMs,
  } = CONFIG.autocomplete;
  if (!endpoint || typeof fetch !== 'function') return;

  const listbox = document.createElement('ul');
  listbox.className = 'columns-job-search-suggestions';
  listbox.id = `${idBase}-suggestions`;
  listbox.setAttribute('role', 'listbox');
  listbox.setAttribute('aria-label', CONFIG.location.label);
  listbox.hidden = true;

  const status = document.createElement('span');
  status.className = 'columns-job-search-status';
  status.setAttribute('role', 'status');

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', listbox.id);
  field.append(listbox, status);

  let timer;
  let controller;
  let active = -1;
  let lastQuery = '';

  const options = () => [...listbox.children];

  const setActive = (index) => {
    const opts = options();
    active = index;
    opts.forEach((opt, i) => opt.setAttribute('aria-selected', i === index));
    if (index >= 0 && opts[index]) {
      input.setAttribute('aria-activedescendant', opts[index].id);
      opts[index].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const close = () => {
    listbox.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  };

  const choose = (opt) => {
    input.value = opt.dataset.value;
    close();
    status.textContent = '';
  };

  const render = (matches) => {
    listbox.textContent = '';
    matches.forEach((match, i) => {
      const li = document.createElement('li');
      li.id = `${listbox.id}-${i}`;
      li.className = 'columns-job-search-suggestion';
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.dataset.value = match.value || match.label;
      li.textContent = match.label || match.value;
      // keep focus in the input while picking with a pointer
      li.addEventListener('mousedown', (e) => e.preventDefault());
      li.addEventListener('click', () => choose(li));
      listbox.append(li);
    });
    const count = matches.length;
    listbox.hidden = !count;
    input.setAttribute('aria-expanded', count ? 'true' : 'false');
    status.textContent = count ? `${count} suggestion${count === 1 ? '' : 's'} available` : '';
    setActive(-1);
  };

  const lookup = async (query) => {
    controller?.abort();
    controller = new AbortController();
    const url = endpoint
      .replace(':maxResults', maxResults)
      .replace(':value', encodeURIComponent(query));
    try {
      const resp = await fetch(url, { signal: controller.signal });
      if (!resp.ok) return;
      const data = await resp.json();
      if (query !== input.value.trim()) return;
      const matches = Array.isArray(data?.matches)
        ? data.matches.filter((m) => m && (m.label || m.value))
        : [];
      render(matches.slice(0, maxResults));
    } catch {
      // aborted, offline or blocked: autocomplete is optional
    }
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    const query = input.value.trim();
    if (query.length < minChars) {
      controller?.abort();
      lastQuery = '';
      render([]);
      return;
    }
    if (query === lastQuery) return;
    timer = setTimeout(() => {
      lastQuery = query;
      lookup(query);
    }, debounceMs);
  });

  input.addEventListener('keydown', (e) => {
    const opts = options();
    const open = !listbox.hidden && opts.length;
    if (e.key === 'ArrowDown') {
      if (!opts.length) return;
      e.preventDefault();
      if (!open) {
        listbox.hidden = false;
        input.setAttribute('aria-expanded', 'true');
      }
      setActive((active + 1) % opts.length);
    } else if (e.key === 'ArrowUp') {
      if (!open) return;
      e.preventDefault();
      setActive(active <= 0 ? opts.length - 1 : active - 1);
    } else if (e.key === 'Enter') {
      if (open && active >= 0) {
        e.preventDefault();
        choose(opts[active]);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        close();
      }
    } else if (e.key === 'Tab') {
      close();
    }
  });

  input.addEventListener('blur', () => close());
}

function buildForm(labelText, linkParas) {
  blockCount += 1;
  const idBase = `columns-job-search-${blockCount}`;
  const anchors = linkParas.flatMap((p) => [...p.querySelectorAll('a[href]')]);
  const destination = resolveDestination(anchors);

  const form = document.createElement('form');
  form.className = 'columns-job-search-form';
  form.setAttribute('role', 'search');
  form.setAttribute('aria-label', labelText || CONFIG.buttonLabel);
  [form.action] = destination.split('/:');
  form.method = 'get';

  const keyword = createField(`${idBase}-title`, 'title', CONFIG.keyword);
  const location = createField(`${idBase}-location`, 'location', CONFIG.location);
  enableAutocomplete(location.field, location.input, `${idBase}-location`);

  const fields = document.createElement('div');
  fields.className = 'columns-job-search-fields';
  fields.append(keyword.field, location.field);

  const actions = document.createElement('div');
  actions.className = 'columns-job-search-actions';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'columns-job-search-submit';
  submit.textContent = labelText || CONFIG.buttonLabel;
  actions.append(submit, ...linkParas);

  form.append(fields, actions);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    window.location.assign(buildSearchUrl(destination, keyword.input.value, location.input.value));
  });
  return form;
}

/** Search column: replaces the button-label paragraph with the search form. */
function decorateSearch(cell) {
  cell.classList.add('columns-job-search-search');
  const children = cellChildren(cell);
  const linkParas = children.filter(isLinkOnly);
  const textParas = children.filter((el) => el.tagName === 'P' && !isLinkOnly(el) && !el.querySelector('picture'));

  // a short plain paragraph after the intro is the authored submit label
  let labelPara = null;
  const last = textParas[textParas.length - 1];
  if (textParas.length >= 2 && last.textContent.trim().length <= 40) labelPara = last;

  linkParas.forEach((p) => p.querySelectorAll('a[href]').forEach((a) => a.classList.add('columns-job-search-link')));

  const form = buildForm(labelPara?.textContent.trim(), linkParas);
  linkParas.forEach((p) => p.classList.add('columns-job-search-link-wrapper'));
  if (labelPara) moveInstrumentation(labelPara, form);

  if (labelPara) labelPara.replaceWith(form);
  // on author the label may sit inside a richtext group: keep the form a direct child
  if (form.parentElement !== cell) cell.append(form);

  // heading + intro copy share the grid row above the form (the matches column
  // starts level with the form on wide screens)
  const intro = document.createElement('div');
  intro.className = 'columns-job-search-intro';
  intro.append(...[...cell.children].filter((el) => el !== form));
  cell.prepend(intro);
}

/** Matches column: the first list is a static vertical stepper. */
function decorateMatches(cell) {
  cell.classList.add('columns-job-search-matches');
  const list = cellChildren(cell).find((el) => el.tagName === 'UL' || el.tagName === 'OL');
  if (!list) return;
  list.classList.add('columns-job-search-steps');
  const first = list.querySelector(':scope > li');
  if (first) {
    first.classList.add('is-current');
    first.setAttribute('aria-current', 'step');
  }
}

/**
 * @param {Element} block
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-job-search-row');
    const cells = [...row.children];
    if (!cells.length) return;
    const searchIdx = Math.max(0, cells.findIndex((c) => c.querySelector('h1')));
    cells.forEach((cell, i) => {
      if (i === searchIdx) decorateSearch(cell);
      else decorateMatches(cell);
    });
    if (cells.length > 1) {
      const divider = document.createElement('div');
      divider.className = 'columns-job-search-divider';
      const label = document.createElement('span');
      label.textContent = 'or';
      divider.append(label);
      cells[0].after(divider);
    }
  });
}
