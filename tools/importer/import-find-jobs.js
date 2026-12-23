/* eslint-disable */
/* global WebImporter */

import columnsJobSearchParser from "./parsers/columns-job-search.js";
import columnsStepsParser from "./parsers/columns-steps.js";
import cardsLinkListParser from "./parsers/cards-link-list.js";
import carouselTestimonialParser from "./parsers/carousel-testimonial.js";
import cardsContainedParser from "./parsers/cards-contained.js";
import columnsMediaSplitParser from "./parsers/columns-media-split.js";
import cardsScrollerParser from "./parsers/cards-scroller.js";
import accordionFaqParser from "./parsers/accordion-faq.js";
import cleanupTransformer from "./transformers/roberthalf-cleanup.js";
import dmImagesTransformer from "./transformers/roberthalf-dm-images.js";
import sectionsTransformer from "./transformers/roberthalf-sections.js";

const PAGE_TEMPLATE = {
  "name": "find-jobs",
  "description": "Find Jobs landing page: job search hero, how-we-help steps, job link lists, testimonials, CTA cards, consulting promo, article scroller and FAQ",
  "urls": [
    "https://www.roberthalf.com/us/en/find-jobs"
  ],
  "blocks": [
    {
      "name": "columns-job-search",
      "instances": [
        ".cmp-findjobsblock"
      ]
    },
    {
      "name": "columns-steps",
      "instances": [
        "rhcl-block-sequence"
      ]
    },
    {
      "name": "cards-link-list",
      "instances": [
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards"
      ]
    },
    {
      "name": "carousel-testimonial",
      "instances": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:has(.cardtestimonial) rhcl-block-scrolling-cards-collection"
      ]
    },
    {
      "name": "cards-contained",
      "instances": [
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-content-card) rhcl-block-stacking-cards"
      ]
    },
    {
      "name": "columns-media-split",
      "instances": [
        "rhcl-block-paired-content"
      ]
    },
    {
      "name": "cards-scroller",
      "instances": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:has(.featuredcard) rhcl-block-scrolling-cards-collection"
      ]
    },
    {
      "name": "accordion-faq",
      "instances": [
        "rhcl-block-qa"
      ]
    }
  ],
  "sections": [
    {
      "id": "find-jobs-hero",
      "name": "Find a job (job search + personalized matches)",
      "selector": [
        ".findjobsblock.aem-GridColumn",
        ".aem-GridColumn:has(> .cmp-findjobsblock)"
      ],
      "style": null,
      "blocks": [
        "columns-job-search"
      ],
      "defaultContent": []
    },
    {
      "id": "how-we-help",
      "name": "How We Help You Find a Job",
      "selector": [
        ".aem-GridColumn:has(rhcl-block-sequence):not(:has(.aem-GridColumn rhcl-block-sequence))"
      ],
      "style": null,
      "blocks": [
        "columns-steps"
      ],
      "defaultContent": []
    },
    {
      "id": "explore-jobs",
      "name": "Explore jobs by title, type and specialization",
      "selector": [
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card)"
      ],
      "style": "light-beige, curved-top, centered",
      "blocks": [
        "cards-link-list"
      ],
      "defaultContent": [
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards > h2",
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards > [slot=\"headline\"]",
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards > [slot=\"copy\"]"
      ]
    },
    {
      "id": "job-alerts",
      "name": "Get alerted about jobs",
      "selector": [
        ".aem-GridColumn:has(rhcl-block-centered-content):not(:has(.aem-GridColumn rhcl-block-centered-content))"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        "rhcl-block-centered-content"
      ]
    },
    {
      "id": "testimonials",
      "name": "What our candidates have said",
      "selector": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:has(.cardtestimonial)"
      ],
      "style": "centered",
      "blocks": [
        "carousel-testimonial"
      ],
      "defaultContent": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:has(.cardtestimonial) rhcl-block-scrolling-cards-collection > h2"
      ]
    },
    {
      "id": "explore-jobs-cta",
      "name": "Explore jobs (action cards)",
      "selector": [
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-content-card)"
      ],
      "style": "centered",
      "blocks": [
        "cards-contained"
      ],
      "defaultContent": [
        ".cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-content-card) rhcl-block-stacking-cards > h2"
      ]
    },
    {
      "id": "consulting-career",
      "name": "Build a rewarding consulting career with us",
      "selector": [
        ".aem-GridColumn:has(rhcl-block-paired-content):not(:has(.aem-GridColumn rhcl-block-paired-content))"
      ],
      "style": null,
      "blocks": [
        "columns-media-split"
      ],
      "defaultContent": []
    },
    {
      "id": "grow-learn",
      "name": "Grow, learn and prepare",
      "selector": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:has(.featuredcard)"
      ],
      "style": "centered",
      "blocks": [
        "cards-scroller"
      ],
      "defaultContent": [
        ".cmp-rhcl-scrolling-cards-collection-block-wrapper:has(.featuredcard) rhcl-block-scrolling-cards-collection > h2"
      ]
    },
    {
      "id": "faq",
      "name": "Frequently asked questions",
      "selector": [
        ".aem-GridColumn:has(rhcl-block-qa):not(:has(.aem-GridColumn rhcl-block-qa))"
      ],
      "style": "centered",
      "blocks": [
        "accordion-faq"
      ],
      "defaultContent": [
        "rhcl-block-qa > h2"
      ]
    }
  ]
};

const parsers = {
  "columns-job-search": columnsJobSearchParser,
  "columns-steps": columnsStepsParser,
  "cards-link-list": cardsLinkListParser,
  "carousel-testimonial": carouselTestimonialParser,
  "cards-contained": cardsContainedParser,
  "columns-media-split": columnsMediaSplitParser,
  "cards-scroller": cardsScrollerParser,
  "accordion-faq": accordionFaqParser,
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
  // Runs on the live (hydrated) page before the importer re-parses its HTML: the cleanup restores
  // content the rhcl-* components moved into shadow roots (action-card links, FAQ answers).
  // Running the cleanup again later is safe.
  onLoad: ({ document }) => {
    if (!CATALOG) cleanupTransformer('beforeTransform', document.body, { document, template: PAGE_TEMPLATE });
  },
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
