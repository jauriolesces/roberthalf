/* eslint-disable */
/* global WebImporter */

/**
 * Robert Half cleanup transformer.
 * Removes non-authorable chrome (header/footer experience fragments, consent
 * banners, chat widgets, tracking iframes, style/link tags) while leaving the
 * rhcl-* web components that the block parsers read from.
 *
 * Shadow-DOM restoration (find-jobs): on hydration some rhcl-* components move
 * authored light-DOM content into their (open) shadow roots, so it is missing
 * from the serialized light DOM the parsers see:
 *  - rhcl-action-card[variant=hyperlink-list]: <a slot="link"> ends up as
 *    shadowRoot rhcl-list-item-base > a
 *  - rhcl-qa-question <div slot="answer">: ends up in the parent rhcl-block-qa
 *    shadowRoot as rhcl-accordion-item[slot=item] > div[slot=content] (same order)
 * restoreShadowContent() copies it back into light DOM in the server-HTML shape
 * (<a slot="link">, <div slot="answer">). It is a no-op when no shadowRoot is
 * present, so it only has an effect when beforeTransform runs on the LIVE
 * document (import script `preprocess` / `onLoad`). helix-importer re-parses
 * document.outerHTML before `transform`, which drops shadow roots, so the
 * import script must call this transformer's beforeTransform on the live
 * document (the generated script does this via markPageTargets in preprocess
 * when CATALOG is true; otherwise call it from `onLoad`/`preprocess`).
 */
function restoreShadowContent(root) {
  const doc = root.ownerDocument || root;

  // Action-card hyperlink lists.
  root.querySelectorAll('rhcl-action-card').forEach((card) => {
    if (!card.shadowRoot || card.querySelector(':scope > a[slot="link"]')) return;
    let links = [...card.shadowRoot.querySelectorAll('rhcl-list-item-base a[href]')];
    if (!links.length) links = [...card.shadowRoot.querySelectorAll('a[href]')];
    links.forEach((a) => {
      const link = doc.createElement('a');
      link.setAttribute('slot', 'link');
      link.setAttribute('href', a.getAttribute('href'));
      if (a.getAttribute('target')) link.setAttribute('target', a.getAttribute('target'));
      link.textContent = a.textContent.trim();
      card.append(link);
    });
  });

  // Q&A answers, rendered by rhcl-block-qa into accordion items.
  root.querySelectorAll('rhcl-block-qa').forEach((qa) => {
    if (!qa.shadowRoot) return;
    // One accordion item per question; an item holds one [slot=content] per
    // authored <div slot="answer"> (multi-paragraph answers have several).
    const contents = [...qa.shadowRoot.querySelectorAll('rhcl-accordion-item')]
      .map((item) => [...item.querySelectorAll(':scope > [slot="content"]')]);
    const questions = [...qa.querySelectorAll(':scope > rhcl-qa-question')];
    questions.forEach((question, i) => {
      if (question.querySelector(':scope > [slot="answer"]')) return;
      let sources = contents[i] || [];
      if (!sources.length && question.shadowRoot) {
        const slot = question.shadowRoot.querySelector('slot[name="answer"]');
        sources = slot && slot.assignedElements ? slot.assignedElements() : [];
      }
      sources.forEach((source) => {
        const answer = doc.createElement('div');
        answer.setAttribute('slot', 'answer');
        answer.innerHTML = source.innerHTML;
        question.append(answer);
      });
    });
  });
}

/**
 * rhcl-block-centered-content has no block parser: flatten it into plain
 * default content (heading, paragraph(s), CTA link paragraph(s)). Handles both
 * the hydrated light DOM (slotted children) and attribute-only markup.
 */
function flattenCenteredContent(root) {
  const doc = root.ownerDocument || root;
  root.querySelectorAll('rhcl-block-centered-content').forEach((block) => {
    const out = [];
    const headingAttr = block.getAttribute('headline');
    if (headingAttr && !block.querySelector('h1, h2, h3, h4, h5, h6')) {
      const h2 = doc.createElement('h2');
      h2.textContent = headingAttr;
      out.push(h2);
    }
    // CTA order = primary, secondary, …; rhcl-button "primary" (filled) is authored as
    // <strong><a>, "secondary" (outlined) as <em><a>, anything else ("text") as a plain link.
    const ctaStyles = ['primary', 'secondary', 'tertiary', 'quaternary']
      .map((n, i) => block.getAttribute(`${n}-cta-style-override`) || ['primary', 'secondary'][i] || 'text');
    let ctaIndex = 0;
    [...block.children].forEach((child) => {
      const tag = child.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag)) {
        const h = doc.createElement(tag);
        h.innerHTML = child.innerHTML;
        out.push(h);
      } else if (tag === 'a') {
        if (!child.getAttribute('href') || !child.textContent.trim()) return;
        const p = doc.createElement('p');
        const a = doc.createElement('a');
        a.setAttribute('href', child.getAttribute('href'));
        a.textContent = child.textContent.trim();
        const style = ctaStyles[ctaIndex] || 'text';
        ctaIndex += 1;
        if (style === 'primary' || style === 'secondary') {
          const wrap = doc.createElement(style === 'primary' ? 'strong' : 'em');
          wrap.append(a);
          p.append(wrap);
        } else {
          p.append(a);
        }
        out.push(p);
      } else if (child.textContent.trim() || child.querySelector('img, picture')) {
        const p = doc.createElement('p');
        p.innerHTML = child.innerHTML.trim();
        out.push(p);
      }
    });
    block.replaceWith(...out);
  });
}

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Copy shadow-root-only authored content back into light DOM (live DOM only).
    restoreShadowContent(element);

    // Decorative, aria-hidden gradient accent shapes (find-jobs hero).
    WebImporter.DOMUtils.remove(element, [
      '.findjobsblock__accents',
      'rhcl-accent-collection',
    ]);

    // Chrome that could interfere with block/section matching.
    WebImporter.DOMUtils.remove(element, [
      // Header and footer experience fragments (migrated separately).
      '.experiencefragment:has(> .cmp-experiencefragment--header)',
      '.experiencefragment:has(> .cmp-experiencefragment--footer)',
      '.cmp-experiencefragment--header',
      '.cmp-experiencefragment--footer',
      'rhcl-block-navigation',
      'rhcl-footer',
      'rhcl-back-to-top-button',
      // Global design-system loader (styles, icon fonts, squircle svg defs).
      'rhcl-base',
      // Cookie / consent (OneTrust).
      '#onetrust-consent-sdk',
      '#onetrust-banner-sdk',
      '#onetrust-pc-sdk',
      '.onetrust-pc-dark-filter',
      // Chat widget, skip links, authoring placeholders.
      '#poly-ai-chat',
      '#skip',
      '#skipToMainContent',
      'a#mainContent',
      '.cq-placeholder',
    ]);
  }

  if (hookName === 'afterTransform') {
    // Default content with no parser (find-jobs job-alerts). Done after parsing so
    // section selectors (:has(rhcl-block-centered-content)) still match in beforeTransform.
    flattenCenteredContent(element);

    // Empty in-page anchors left next to components (e.g. <a id="secondarySidebarModalId">).
    element.querySelectorAll('a[id]:not([href])').forEach((a) => {
      if (!a.textContent.trim() && !a.querySelector('img, picture')) a.remove();
    });

    // Final non-authorable leftovers. Do NOT remove HTML comments here:
    // XWalk field hints are emitted as comments by the parsers.
    WebImporter.DOMUtils.remove(element, [
      'iframe',
      'script',
      'style',
      'noscript',
      'link',
      'meta',
      'header',
      'footer',
      'nav',
    ]);

    // Tracking pixels injected at runtime (e.g. verifi.pdscrb.com/tag, doubleclick).
    element.querySelectorAll('img[src*="pdscrb.com"], img[src*="doubleclick.net"], img[width="1"][height="1"]').forEach((img) => {
      const wrapper = img.closest('p') || img.closest('picture') || img;
      wrapper.remove();
    });

    // Strip tracking / data-layer attributes.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (
          attr.name.startsWith('data-cmp-')
          || attr.name.startsWith('data-analytics')
          || attr.name.startsWith('data-tracking')
          || attr.name === 'onclick'
        ) {
          el.removeAttribute(attr.name);
        }
      });
    });
  }
}
