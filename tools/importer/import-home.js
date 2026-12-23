/* eslint-disable */
/* global WebImporter */

import heroFullBleedParser from "./parsers/hero-full-bleed.js";
import cardsScrollerParser from "./parsers/cards-scroller.js";
import cardsStatsParser from "./parsers/cards-stats.js";
import columnsFeaturesParser from "./parsers/columns-features.js";
import tabsMediaRightParser from "./parsers/tabs-media-right.js";
import carouselTestimonialParser from "./parsers/carousel-testimonial.js";
import cleanupTransformer from "./transformers/roberthalf-cleanup.js";
import dmImagesTransformer from "./transformers/roberthalf-dm-images.js";
import sectionsTransformer from "./transformers/roberthalf-sections.js";

const PAGE_TEMPLATE = {
  "name": "home",
  "urls": [
    "https://www.roberthalf.com/us/en"
  ],
  "representativeUrl": "https://www.roberthalf.com/us/en",
  "description": "Robert Half US homepage: full-bleed hero, insights card scroller, stats, feature columns, specialized-talent tabs, testimonial carousel",
  "blocks": [
    {
      "name": "hero-full-bleed",
      "instances": [
        "rhcl-block-full-width-hero"
      ]
    },
    {
      "name": "cards-scroller",
      "instances": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper.rhcl__background--none rhcl-block-scrolling-cards-collection"
      ]
    },
    {
      "name": "cards-stats",
      "instances": [
        "rhcl-block-data-visualization"
      ]
    },
    {
      "name": "columns-features",
      "instances": [
        "rhcl-block-paired-content"
      ]
    },
    {
      "name": "tabs-media-right",
      "instances": [
        "rhcl-block-tabbed-content"
      ]
    },
    {
      "name": "carousel-testimonial",
      "instances": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:not(.rhcl__background--none) rhcl-block-scrolling-cards-collection"
      ]
    }
  ],
  "urlPattern": "/us/*",
  "sections": [
    {
      "id": "hero",
      "name": "Hero",
      "selector": [
        ".aem-GridColumn:has(> rhcl-block-full-width-hero)"
      ],
      "style": null,
      "blocks": [
        "hero-full-bleed"
      ],
      "defaultContent": []
    },
    {
      "id": "hiring-trends",
      "name": "Hiring Trends and Insights",
      "selector": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper.rhcl__background--none"
      ],
      "style": null,
      "blocks": [
        "cards-scroller"
      ],
      "defaultContent": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper.rhcl__background--none rhcl-block-scrolling-cards-collection > h2"
      ]
    },
    {
      "id": "why-robert-half",
      "name": "Why Robert Half",
      "selector": [
        ".aem-GridColumn:has(> rhcl-block-data-visualization)"
      ],
      "style": null,
      "blocks": [
        "cards-stats"
      ],
      "defaultContent": [
        "rhcl-block-data-visualization > h2"
      ]
    },
    {
      "id": "why-features",
      "name": "How we help",
      "selector": [
        ".aem-GridColumn:has(> rhcl-block-paired-content)"
      ],
      "style": null,
      "blocks": [
        "columns-features"
      ],
      "defaultContent": []
    },
    {
      "id": "specialized-talent",
      "name": "Add Specialized Talent Across Your Organization",
      "selector": [
        ".experiencefragment:has(.cmp-experiencefragment--tcb)",
        ".cmp-experiencefragment--tcb"
      ],
      "style": "light-grey",
      "blocks": [
        "tabs-media-right"
      ],
      "defaultContent": [
        "rhcl-block-tabbed-content > h2"
      ]
    },
    {
      "id": "testimonials",
      "name": "Explore Testimonials",
      "selector": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:not(.rhcl__background--none)"
      ],
      "style": null,
      "blocks": [
        "carousel-testimonial"
      ],
      "defaultContent": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:not(.rhcl__background--none) rhcl-block-scrolling-cards-collection > h2"
      ]
    }
  ]
};

const parsers = {
  "hero-full-bleed": heroFullBleedParser,
  "cards-scroller": cardsScrollerParser,
  "cards-stats": cardsStatsParser,
  "columns-features": columnsFeaturesParser,
  "tabs-media-right": tabsMediaRightParser,
  "carousel-testimonial": carouselTestimonialParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, dmImagesTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
