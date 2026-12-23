import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Scene7 named renditions used by the source hero (RHCL image profile).
 * Each preset is pre-cropped for its viewport range, so `wid` must not be
 * added (Scene7 would answer with a centred crop of the authored preset).
 */
const RENDITIONS = [
  {
    name: 'Large', media: '(min-width: 1024px)', width: 2500, height: 975,
  },
  {
    name: 'Medium', media: '(min-width: 768px)', width: 1023, height: 710,
  },
  {
    name: 'Small', media: '', width: 767, height: 380,
  },
];
const PRESET_RE = /^(.+):(Small|Medium|Large)-(\d)x$/i;

/**
 * Parses a Scene7 preset URL (`…/is/image/<co>/<asset>:Large-1x?…`).
 * @param {string} src
 * @returns {{ origin: string, asset: string, params: string[] } | null}
 */
function parseScene7Preset(src) {
  let url;
  try {
    url = new URL(src, window.location.href);
  } catch {
    return null;
  }
  if (!url.pathname.startsWith('/is/image/')) return null;
  const match = url.pathname.match(PRESET_RE);
  if (!match) return null;
  // keep the query verbatim (Scene7 needs literal `$`), minus any `wid`
  const params = url.search.replace(/^\?/, '').split('&')
    .filter((p) => p && p.split('=')[0] !== 'wid');
  return { origin: url.origin, asset: match[1], params };
}

function renditionUrl({ origin, asset, params }, name, density, fmt) {
  const query = params.filter((p) => p.split('=')[0] !== 'fmt');
  if (fmt) query.push(`fmt=${fmt}`);
  return `${origin}${asset}:${name}-${density}x${query.length ? `?${query.join('&')}` : ''}`;
}

/**
 * Reads the Scene7 preset from the picture built by the DM auto-block, keeping
 * its per-type formats (webp source + jpeg fallback).
 * @param {Element} media
 */
function getPresetSources(media) {
  const img = media.querySelector('picture img');
  const preset = img && parseScene7Preset(img.getAttribute('src'));
  if (!preset) return null;
  const formats = [...img.parentElement.querySelectorAll('source[type]')]
    .map((s) => ({ type: s.type, fmt: (s.srcset.match(/[?&]fmt=([^&\s]+)/) || [])[1] || '' }))
    .filter((f, i, all) => f.fmt && all.findIndex((o) => o.type === f.type) === i);
  if (!formats.length) formats.push({ type: '', fmt: '' });
  return { preset, formats, img };
}

/**
 * Replaces the hero image with the source's art-directed Scene7 renditions.
 * @param {Element} media
 * @returns {boolean} true when renditions were applied
 */
function applyRenditions(media) {
  const found = getPresetSources(media);
  if (!found) return false;
  const { preset, formats, img: oldImg } = found;
  const oldPicture = oldImg.closest('picture');

  const picture = document.createElement('picture');
  formats.forEach(({ type, fmt }) => {
    RENDITIONS.forEach(({
      name, media: query, width, height,
    }) => {
      const source = document.createElement('source');
      if (type) source.type = type;
      source.srcset = `${renditionUrl(preset, name, 1, fmt)} 1x, ${renditionUrl(preset, name, 2, fmt)} 2x`;
      if (query) source.setAttribute('media', query);
      // reserve each rendition's box before it loads (no layout shift)
      source.width = width;
      source.height = height;
      picture.append(source);
    });
  });

  const img = document.createElement('img');
  const fallback = formats[formats.length - 1].fmt;
  img.src = renditionUrl(preset, 'Large', 1, fallback);
  img.width = RENDITIONS[0].width;
  img.height = RENDITIONS[0].height;
  img.alt = oldImg.alt;
  picture.append(img);

  moveInstrumentation(oldPicture, picture);
  moveInstrumentation(oldImg, img);
  // DA canvas image mapping (data-image-*) must follow the rebuilt image
  [...oldImg.attributes]
    .filter(({ name }) => name.startsWith('data-image-'))
    .forEach(({ name, value }) => img.setAttribute(name, value));
  oldPicture.replaceWith(picture);
  return true;
}

/**
 * Hero Full Bleed
 * Rows (xwalk model order):
 *   1. background image (image + imageAlt)
 *   2. text: heading, intro paragraph(s), CTA links
 * The image fills the whole block; the text sits on top of it.
 * @param {Element} block
 */
export default function decorate(block) {
  const rows = [...block.children];

  const media = document.createElement('div');
  media.className = 'hero-full-bleed-media';
  const content = document.createElement('div');
  content.className = 'hero-full-bleed-content';

  rows.forEach((row) => {
    const hasText = row.textContent.trim() !== '';
    const pictures = [...row.querySelectorAll('picture')];

    if (!hasText && pictures.length) {
      // pure media row
      pictures.forEach((pic) => {
        const wrapper = pic.parentElement?.tagName === 'P' ? pic.parentElement : pic;
        media.append(wrapper);
      });
      row.remove();
      return;
    }

    if (!hasText) {
      // empty or config-only row
      row.remove();
      return;
    }

    // text row: pull any inline background picture out into the media layer
    pictures.forEach((pic) => {
      const p = pic.parentElement;
      if (p && p.tagName === 'P' && p.children.length === 1 && p.textContent.trim() === '') {
        media.append(p);
      } else {
        media.append(pic);
      }
    });

    const cells = [...row.children];
    cells.forEach((cell) => {
      while (cell.firstChild) content.append(cell.firstChild);
    });
    row.remove();
  });

  // group consecutive CTA paragraphs into one actions container
  const ctas = [...content.querySelectorAll(':scope > p')].filter((p) => {
    const links = p.querySelectorAll('a');
    return links.length > 0 && p.textContent.trim() === [...links].map((a) => a.textContent).join('').trim();
  });
  if (ctas.length) {
    const actions = document.createElement('div');
    actions.className = 'hero-full-bleed-actions';
    ctas[0].before(actions);
    ctas.forEach((p) => actions.append(p));
  }

  if (applyRenditions(media)) block.classList.add('has-renditions');

  const img = media.querySelector('img');
  if (img) {
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
  }

  if (media.children.length) {
    block.append(media);
  } else {
    block.classList.add('no-media');
  }
  block.append(content);
}
