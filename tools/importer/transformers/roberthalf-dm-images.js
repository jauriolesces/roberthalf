/* eslint-disable */
/* global WebImporter */

/**
 * Robert Half Dynamic Media / Scene7 image transformer (afterTransform only).
 * Rewrites DM <img> elements to anchors that survive markdown / md2jcr:
 *  - Unlinked: <a href="DM-URL" title="alt">DM-URL</a> (title omitted when alt empty)
 *  - Linked:   keep the navigation href, set title to DM-URL, text = alt (or sentinel)
 * Mixed-content anchors are skipped.
 */
const EMPTY_ALT_SENTINEL = 'Image without alt text';

function detectDynamicMediaUrl(urlStr) {
  if (typeof urlStr !== 'string') return false;
  if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
  let u;
  try { u = new URL(urlStr, 'https://x/'); } catch (e) { return false; }
  if (u.pathname.startsWith('/is/image/')) return 'scene7';
  if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname)
      && u.pathname.startsWith('/adobe/assets/urn:')) {
    return 'dm-openapi';
  }
  return false;
}

function isDynamicMediaImageUrl(urlStr) {
  const family = detectDynamicMediaUrl(urlStr);
  if (family !== 'dm-openapi') return family === 'scene7';
  const { pathname } = new URL(urlStr, 'https://x/');
  return /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(pathname)
    && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(pathname);
}

function absolutize(src) {
  if (!src) return src;
  return src.startsWith('//') ? `https:${src}` : src;
}

// True when the image is the sole meaningful descendant of the anchor.
function isSoleContent(anchor, img) {
  const clone = anchor.cloneNode(true);
  clone.querySelectorAll('img, picture, source').forEach((n) => n.remove());
  if (clone.textContent.trim() !== '') return false;
  return anchor.querySelectorAll('img').length === 1 && anchor.contains(img);
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  const document = element.ownerDocument;

  [...element.querySelectorAll('img')].forEach((img) => {
    const src = absolutize(img.getAttribute('src') || '');
    if (!isDynamicMediaImageUrl(src)) return;

    const alt = (img.getAttribute('alt') || '').trim();
    const picture = img.closest('picture');
    const node = picture || img;
    const anchor = img.closest('a');

    if (anchor) {
      if (!isSoleContent(anchor, img)) {
        console.warn(`[roberthalf-dm-images] skipping DM image inside mixed-content link: ${src}`);
        return;
      }
      anchor.setAttribute('title', src);
      anchor.textContent = alt || EMPTY_ALT_SENTINEL;
      return;
    }

    const a = document.createElement('a');
    a.setAttribute('href', src);
    if (alt) a.setAttribute('title', alt);
    a.textContent = src;
    node.replaceWith(a);
  });
}
