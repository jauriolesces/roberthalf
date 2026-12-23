/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-find-jobs.js
  var import_find_jobs_exports = {};
  __export(import_find_jobs_exports, {
    default: () => import_find_jobs_default
  });

  // tools/importer/parsers/columns-job-search.js
  function text(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function linkPara(document, href, label, wrapTag) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.setAttribute("href", href);
    a.textContent = label;
    if (wrapTag) {
      const wrap = document.createElement(wrapTag);
      wrap.appendChild(a);
      p.appendChild(wrap);
    } else {
      p.appendChild(a);
    }
    return p;
  }
  function parse(element, { document }) {
    const searchCell = [];
    const header = element.querySelector(".findjobsblock__header") || element;
    const group = header.querySelector("rhcl-content-group");
    const h1Text = text(header.querySelector('[slot="headline"], h1')) || (group && group.getAttribute("headline") || "").trim();
    if (h1Text) {
      const h1 = document.createElement("h1");
      h1.textContent = h1Text;
      searchCell.push(h1);
    }
    const introText = text(header.querySelector('[slot="copy"]')) || (group && group.getAttribute("copy") || "").trim();
    if (introText) {
      const p = document.createElement("p");
      p.textContent = introText;
      searchCell.push(p);
    }
    const searchBar = element.querySelector("rhcl-search-bar");
    const searchLabel = (searchBar && searchBar.getAttribute("search-label") || "Search jobs").trim();
    const labelP = document.createElement("p");
    labelP.textContent = searchLabel;
    searchCell.push(labelP);
    const allLabel = (searchBar && searchBar.getAttribute("secondary-cta-label") || "").trim();
    const allHref = (searchBar && searchBar.getAttribute("secondary-cta-destination") || "").trim();
    if (allLabel && allHref) searchCell.push(linkPara(document, allHref, allLabel));
    const matchesCell = [];
    const matches = element.querySelector(".findjobsblock__matches") || element;
    const h2Text = text(matches.querySelector('[slot="headline"], h2'));
    if (h2Text) {
      const h2 = document.createElement("h2");
      h2.textContent = h2Text;
      matchesCell.push(h2);
    }
    const matchesCopy = text(matches.querySelector('[slot="copy"]'));
    if (matchesCopy) {
      const p = document.createElement("p");
      p.textContent = matchesCopy;
      matchesCell.push(p);
    }
    const steps = Array.from(matches.querySelectorAll("rhcl-stepper-item")).map((item) => (item.getAttribute("label") || text(item)).trim()).filter(Boolean);
    if (steps.length) {
      const ul = document.createElement("ul");
      steps.forEach((label) => {
        const li = document.createElement("li");
        li.textContent = label;
        ul.appendChild(li);
      });
      matchesCell.push(ul);
    }
    const button = matches.querySelector("rhcl-button");
    const ctaSrc = button && button.querySelector("a[href]") || matches.querySelector('a[slot="link"][href]');
    const ctaHref = ctaSrc && ctaSrc.getAttribute("href") || button && button.getAttribute("destination") || "";
    const ctaLabel = text(ctaSrc) || (button && button.getAttribute("label") || "").trim();
    if (ctaHref && ctaLabel) {
      const variant = button && button.getAttribute("variant") || "";
      const wrap = variant === "primary" ? "strong" : variant === "secondary" ? "em" : null;
      matchesCell.push(linkPara(document, ctaHref, ctaLabel, wrap));
    }
    const cells = [[searchCell, matchesCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-job-search", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-steps.js
  function text2(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function parse2(element, { document }) {
    const imageCell = [];
    const srcImg = element.querySelector(':scope > img[slot="accent-image"]') || element.querySelector(":scope > img, :scope > picture img");
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document.createElement("img");
      img.setAttribute("src", srcImg.getAttribute("src"));
      img.setAttribute("alt", srcImg.getAttribute("alt") || "");
      imageCell.push(img);
    }
    const textCell = [];
    const headingText = text2(element.querySelector(':scope > [slot="headline"]')) || (element.getAttribute("headline") || element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText;
      textCell.push(h2);
    }
    const introText = text2(element.querySelector(':scope > [slot="copy"]')) || (element.getAttribute("copy") || "").trim();
    if (introText) {
      const p = document.createElement("p");
      p.textContent = introText;
      textCell.push(p);
    }
    element.querySelectorAll(":scope > rhcl-sequence-step").forEach((step) => {
      const title = text2(step.querySelector(':scope > [slot="headline"]')) || (step.getAttribute("headline") || "").trim();
      const copy = text2(step.querySelector(':scope > [slot="copy"]')) || (step.getAttribute("copy") || "").trim();
      if (title) {
        const h3 = document.createElement("h3");
        h3.textContent = title;
        textCell.push(h3);
      }
      if (copy) {
        const p = document.createElement("p");
        p.textContent = copy;
        textCell.push(p);
      }
      const cta = Array.from(step.querySelectorAll(":scope > a[href]")).find((a) => text2(a));
      if (cta) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", cta.getAttribute("href"));
        a.textContent = text2(cta);
        p.appendChild(a);
        textCell.push(p);
      }
    });
    const cells = [[imageCell, textCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-steps", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-link-list.js
  function text3(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function parse3(element, { document }) {
    const headingText = text3(element.querySelector(':scope > h2, :scope > [slot="headline"]')) || (element.getAttribute("headline") || element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText;
      element.before(h2);
    }
    const copyText = text3(element.querySelector(':scope > [slot="copy"]')) || (element.getAttribute("copy") || "").trim();
    if (copyText) {
      const p = document.createElement("p");
      p.textContent = copyText;
      element.before(p);
    }
    const cards = Array.from(element.querySelectorAll("rhcl-action-card"));
    const cells = [];
    cards.forEach((card) => {
      const textFrag = document.createDocumentFragment();
      const nodes = [];
      const title = (card.getAttribute("headline") || "").trim() || text3(card.querySelector(':scope > [slot="headline"]')) || (card.getAttribute("component-title") || "").trim();
      if (title) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = title;
        p.appendChild(strong);
        nodes.push(p);
      }
      let links = Array.from(card.querySelectorAll(':scope > a[slot="link"][href]'));
      if (!links.length) links = Array.from(card.querySelectorAll("a[href]"));
      if (!links.length && card.shadowRoot) {
        links = Array.from(card.shadowRoot.querySelectorAll("rhcl-list-item-base a[href]"));
        if (!links.length) links = Array.from(card.shadowRoot.querySelectorAll("a[href]"));
      }
      links = links.filter((a) => text3(a));
      if (links.length) {
        const ul = document.createElement("ul");
        links.forEach((src) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.setAttribute("href", src.getAttribute("href"));
          a.textContent = text3(src);
          li.appendChild(a);
          ul.appendChild(li);
        });
        nodes.push(ul);
      }
      if (nodes.length) {
        textFrag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push(["", textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-link-list", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-testimonial.js
  function slotText(card, names) {
    for (const name of names) {
      const el = card.querySelector(`[slot="${name}"]`);
      if (el && el.textContent.trim()) return el.textContent.trim();
    }
    return "";
  }
  function parse4(element, { document }) {
    const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
    const headingText = heading && heading.textContent.trim() || (element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText;
      element.before(h2);
    }
    const cards = Array.from(element.querySelectorAll("rhcl-content-card"));
    const cells = [];
    cards.forEach((card) => {
      const imageFrag = document.createDocumentFragment();
      const srcImg = card.querySelector("img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const quote = (card.getAttribute("copy") || "").trim() || slotText(card, ["copy", "quote"]) || (card.querySelector("blockquote, p") ? card.querySelector("blockquote, p").textContent.trim() : "");
      const jobTitle = (card.getAttribute("job-title") || "").trim();
      const author = (card.getAttribute("author") || "").replace(/\s+/g, " ").trim();
      const attribution = jobTitle || slotText(card, ["job-title", "attribution", "author"]) || author;
      const showAuthor = Boolean(jobTitle && author && author !== jobTitle);
      const textFrag = document.createDocumentFragment();
      const nodes = [];
      if (quote) {
        const p = document.createElement("p");
        p.textContent = quote;
        nodes.push(p);
      }
      if (showAuthor) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = author;
        p.append(strong, document.createElement("br"), document.createTextNode(jobTitle));
        nodes.push(p);
      } else if (attribution) {
        const p = document.createElement("p");
        p.textContent = attribution;
        nodes.push(p);
      }
      if (nodes.length) {
        textFrag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-testimonial", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-contained.js
  function text4(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function parse5(element, { document }) {
    const headingText = text4(element.querySelector(':scope > h2, :scope > [slot="headline"]')) || (element.getAttribute("headline") || element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText;
      element.before(h2);
    }
    const cards = Array.from(element.querySelectorAll("rhcl-content-card"));
    const cells = [];
    cards.forEach((card) => {
      const imageFrag = document.createDocumentFragment();
      const srcImg = card.querySelector('img[slot="image"], img[slot="icon"]');
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const nodes = [];
      const icon = (card.getAttribute("icon") || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
      if (icon && !imageFrag.childNodes.length) {
        const p = document.createElement("p");
        p.textContent = `:${icon}:`;
        nodes.push(p);
      }
      const titleText = text4(card.querySelector(':scope > [slot="headline"]')) || (card.getAttribute("headline") || card.getAttribute("component-title") || "").trim();
      if (titleText) {
        const h3 = document.createElement("h3");
        h3.textContent = titleText;
        nodes.push(h3);
      }
      const copyText = text4(card.querySelector(':scope > [slot="copy"]')) || (card.getAttribute("copy") || "").trim();
      if (copyText) {
        const p = document.createElement("p");
        p.textContent = copyText;
        nodes.push(p);
      }
      const ctaSrc = card.querySelector(':scope > a[slot="cta"][href]') || Array.from(card.querySelectorAll(":scope > a[href]")).find((a) => text4(a));
      const ctaHref = ctaSrc && ctaSrc.getAttribute("href") || (card.getAttribute("cta-destination") || "").trim();
      const ctaLabel = text4(ctaSrc) || (card.getAttribute("cta-label") || "").trim();
      if (ctaHref && ctaLabel) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", ctaHref);
        a.textContent = ctaLabel;
        const type = (card.getAttribute("cta-type") || "").trim();
        if (type === "primary" || type === "secondary") {
          const wrap = document.createElement(type === "primary" ? "strong" : "em");
          wrap.appendChild(a);
          p.appendChild(wrap);
        } else {
          p.appendChild(a);
        }
        nodes.push(p);
      }
      const textFrag = document.createDocumentFragment();
      if (nodes.length) {
        textFrag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-contained", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-media-split.js
  function text5(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function ctaPara(document, src, wrapTag) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.setAttribute("href", src.getAttribute("href"));
    a.textContent = text5(src);
    const wrap = document.createElement(wrapTag);
    wrap.appendChild(a);
    p.appendChild(wrap);
    return p;
  }
  function parse6(element, { document }) {
    const imageCell = [];
    const srcImg = element.querySelector(':scope > img[slot="accent-image"]') || element.querySelector(":scope > img, :scope > picture img");
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document.createElement("img");
      img.setAttribute("src", srcImg.getAttribute("src"));
      img.setAttribute("alt", srcImg.getAttribute("alt") || "");
      imageCell.push(img);
    }
    const textCell = [];
    const headingText = text5(element.querySelector(':scope > [slot="headline"]')) || (element.getAttribute("headline") || element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText;
      textCell.push(h2);
    }
    const copyText = text5(element.querySelector(':scope > [slot="copy"]')) || (element.getAttribute("copy") || "").trim();
    if (copyText) {
      const p = document.createElement("p");
      p.textContent = copyText;
      textCell.push(p);
    }
    element.querySelectorAll(':scope > rhcl-content-list, :scope > [slot="list"]').forEach((list) => {
      const items = Array.from(list.querySelectorAll("rhcl-content-list-item, li")).map((item) => text5(item)).filter(Boolean);
      if (!items.length) return;
      const ul = document.createElement("ul");
      items.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        ul.appendChild(li);
      });
      textCell.push(ul);
    });
    const primary = element.querySelector(':scope > a[slot="primary-cta"][href]');
    const secondary = element.querySelector(':scope > a[slot="secondary-cta"][href]');
    if (primary && text5(primary)) textCell.push(ctaPara(document, primary, "strong"));
    if (secondary && text5(secondary)) textCell.push(ctaPara(document, secondary, "em"));
    const mediaRight = (element.getAttribute("layout") || "").trim() === "media-right";
    const cells = [mediaRight ? [textCell, imageCell] : [imageCell, textCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-media-split", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-scroller.js
  function parse7(element, { document }) {
    const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
    if (heading) {
      const h2 = document.createElement("h2");
      h2.textContent = heading.textContent.trim();
      element.before(h2);
    } else if (element.getAttribute("component-title")) {
      const h2 = document.createElement("h2");
      h2.textContent = element.getAttribute("component-title").trim();
      element.before(h2);
    }
    const cards = Array.from(element.querySelectorAll("rhcl-content-card"));
    const cells = [];
    cards.forEach((card) => {
      const imageFrag = document.createDocumentFragment();
      const srcImg = card.querySelector('img[slot="image"], img');
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document.createDocumentFragment();
      const textNodes = [];
      const eyebrow = (card.getAttribute("eyebrow") || "").trim();
      if (eyebrow) {
        const p = document.createElement("p");
        p.textContent = eyebrow;
        textNodes.push(p);
      }
      const titleLink = card.querySelector('a[slot="headline"], a.rhcl-interactive-heading__link');
      const titleEl = titleLink || card.querySelector('[slot="headline"], h2, h3, h4');
      const titleText = titleEl && titleEl.textContent.trim() || (card.getAttribute("component-title") || "").trim();
      const href = titleLink && titleLink.getAttribute("href") || card.getAttribute("cta-destination") || card.getAttribute("href") || "";
      if (titleText) {
        const h3 = document.createElement("h3");
        if (href) {
          const a = document.createElement("a");
          a.setAttribute("href", href);
          a.textContent = titleText;
          h3.appendChild(a);
        } else {
          h3.textContent = titleText;
        }
        textNodes.push(h3);
      }
      const copyEl = card.querySelector('[slot="copy"], span.rhcl-typography--body2');
      const copyText = copyEl && copyEl.textContent.trim() || (card.getAttribute("copy") || "").trim();
      if (copyText) {
        const p = document.createElement("p");
        p.textContent = copyText;
        textNodes.push(p);
      }
      if (textNodes.length) {
        textFrag.appendChild(document.createComment(" field:text "));
        textNodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-scroller", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-faq.js
  var LIST_TAGS = ["UL", "OL", "RHCL-LIST-BASE"];
  var ITEM_TAGS = ["LI", "RHCL-LIST-ITEM-BASE"];
  var SKIP_TAGS = ["STYLE", "SCRIPT", "TEMPLATE", "SLOT"];
  var INLINE_KEEP = { STRONG: "strong", B: "strong", EM: "em", I: "em", U: "u", SUP: "sup", SUB: "sub" };
  var BLOCKISH = "p, div, ul, ol, rhcl-list-base, rhcl-typography, h1, h2, h3, h4, h5, h6, table";
  function clean(s) {
    return s.replace(/\u00a0/g, " ").replace(/\s+/g, " ");
  }
  function appendInline(document, src, dest) {
    src.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        const t = clean(n.textContent);
        if (t) dest.appendChild(document.createTextNode(t));
      } else if (n.nodeType === 1) {
        if (SKIP_TAGS.includes(n.tagName)) return;
        if (n.tagName === "A" && n.getAttribute("href")) {
          const a = document.createElement("a");
          a.setAttribute("href", n.getAttribute("href"));
          a.textContent = clean(n.textContent).trim();
          if (a.textContent) dest.appendChild(a);
        } else if (n.tagName === "BR") {
          dest.appendChild(document.createElement("br"));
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
    if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^\s+/, "");
    const last = el.lastChild;
    if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/\s+$/, "");
  }
  function makeList(document, listEl) {
    const ul = document.createElement(listEl.tagName === "OL" ? "ol" : "ul");
    Array.from(listEl.querySelectorAll("*")).filter((el) => ITEM_TAGS.includes(el.tagName)).filter((el) => {
      for (let p = el.parentElement; p && p !== listEl; p = p.parentElement) {
        if (ITEM_TAGS.includes(p.tagName)) return false;
      }
      return true;
    }).forEach((item) => {
      const li = document.createElement("li");
      appendInline(document, item, li);
      trimEdges(li);
      if (li.textContent.trim()) ul.appendChild(li);
    });
    return ul.children.length ? ul : null;
  }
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
        pending = pending || document.createElement("p");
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
        const p = document.createElement("p");
        appendInline(document, n, p);
        trimEdges(p);
        if (p.textContent.trim()) out.push(p);
      } else {
        pending = pending || document.createElement("p");
        appendInline(document, { childNodes: [n] }, pending);
      }
    });
    flush();
  }
  function parse8(element, { document }) {
    const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
    const headingText = heading && heading.textContent.trim() || (element.getAttribute("headline") || element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText.replace(/\s+/g, " ");
      element.before(h2);
    }
    const shadowContents = element.shadowRoot ? Array.from(element.shadowRoot.querySelectorAll("rhcl-accordion-item")).map((item) => Array.from(item.querySelectorAll(':scope > [slot="content"]'))) : [];
    const questions = Array.from(element.querySelectorAll(":scope > rhcl-qa-question"));
    const cells = [];
    questions.forEach((question, i) => {
      const qEl = question.querySelector(':scope > [slot="copy"], :scope > [slot="question"]');
      const qText = clean(qEl && qEl.textContent || question.getAttribute("component-title") || question.getAttribute("question") || "").trim();
      const summaryFrag = document.createDocumentFragment();
      if (qText) {
        summaryFrag.appendChild(document.createComment(" field:summary "));
        summaryFrag.appendChild(document.createTextNode(qText));
      }
      let answers = Array.from(question.querySelectorAll(':scope > [slot="answer"]'));
      if (!answers.length && shadowContents[i]) answers = shadowContents[i];
      const nodes = [];
      answers.forEach((ans) => convertBlocks(document, { childNodes: [ans] }, nodes));
      if (!nodes.length) {
        const answerAttr = (question.getAttribute("answer") || "").trim();
        if (answerAttr) {
          const p = document.createElement("p");
          p.textContent = answerAttr;
          nodes.push(p);
        }
      }
      const textFrag = document.createDocumentFragment();
      if (nodes.length) {
        textFrag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([summaryFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "accordion-faq", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/roberthalf-cleanup.js
  function restoreShadowContent(root) {
    const doc = root.ownerDocument || root;
    root.querySelectorAll("rhcl-action-card").forEach((card) => {
      if (!card.shadowRoot || card.querySelector(':scope > a[slot="link"]')) return;
      let links = [...card.shadowRoot.querySelectorAll("rhcl-list-item-base a[href]")];
      if (!links.length) links = [...card.shadowRoot.querySelectorAll("a[href]")];
      links.forEach((a) => {
        const link = doc.createElement("a");
        link.setAttribute("slot", "link");
        link.setAttribute("href", a.getAttribute("href"));
        if (a.getAttribute("target")) link.setAttribute("target", a.getAttribute("target"));
        link.textContent = a.textContent.trim();
        card.append(link);
      });
    });
    root.querySelectorAll("rhcl-block-qa").forEach((qa) => {
      if (!qa.shadowRoot) return;
      const contents = [...qa.shadowRoot.querySelectorAll("rhcl-accordion-item")].map((item) => [...item.querySelectorAll(':scope > [slot="content"]')]);
      const questions = [...qa.querySelectorAll(":scope > rhcl-qa-question")];
      questions.forEach((question, i) => {
        if (question.querySelector(':scope > [slot="answer"]')) return;
        let sources = contents[i] || [];
        if (!sources.length && question.shadowRoot) {
          const slot = question.shadowRoot.querySelector('slot[name="answer"]');
          sources = slot && slot.assignedElements ? slot.assignedElements() : [];
        }
        sources.forEach((source) => {
          const answer = doc.createElement("div");
          answer.setAttribute("slot", "answer");
          answer.innerHTML = source.innerHTML;
          question.append(answer);
        });
      });
    });
  }
  function flattenCenteredContent(root) {
    const doc = root.ownerDocument || root;
    root.querySelectorAll("rhcl-block-centered-content").forEach((block) => {
      const out = [];
      const headingAttr = block.getAttribute("headline");
      if (headingAttr && !block.querySelector("h1, h2, h3, h4, h5, h6")) {
        const h2 = doc.createElement("h2");
        h2.textContent = headingAttr;
        out.push(h2);
      }
      const ctaStyles = ["primary", "secondary", "tertiary", "quaternary"].map((n, i) => block.getAttribute(`${n}-cta-style-override`) || ["primary", "secondary"][i] || "text");
      let ctaIndex = 0;
      [...block.children].forEach((child) => {
        const tag = child.tagName.toLowerCase();
        if (/^h[1-6]$/.test(tag)) {
          const h = doc.createElement(tag);
          h.innerHTML = child.innerHTML;
          out.push(h);
        } else if (tag === "a") {
          if (!child.getAttribute("href") || !child.textContent.trim()) return;
          const p = doc.createElement("p");
          const a = doc.createElement("a");
          a.setAttribute("href", child.getAttribute("href"));
          a.textContent = child.textContent.trim();
          const style = ctaStyles[ctaIndex] || "text";
          ctaIndex += 1;
          if (style === "primary" || style === "secondary") {
            const wrap = doc.createElement(style === "primary" ? "strong" : "em");
            wrap.append(a);
            p.append(wrap);
          } else {
            p.append(a);
          }
          out.push(p);
        } else if (child.textContent.trim() || child.querySelector("img, picture")) {
          const p = doc.createElement("p");
          p.innerHTML = child.innerHTML.trim();
          out.push(p);
        }
      });
      block.replaceWith(...out);
    });
  }
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      restoreShadowContent(element);
      WebImporter.DOMUtils.remove(element, [
        ".findjobsblock__accents",
        "rhcl-accent-collection"
      ]);
      WebImporter.DOMUtils.remove(element, [
        // Header and footer experience fragments (migrated separately).
        ".experiencefragment:has(> .cmp-experiencefragment--header)",
        ".experiencefragment:has(> .cmp-experiencefragment--footer)",
        ".cmp-experiencefragment--header",
        ".cmp-experiencefragment--footer",
        "rhcl-block-navigation",
        "rhcl-footer",
        "rhcl-back-to-top-button",
        // Global design-system loader (styles, icon fonts, squircle svg defs).
        "rhcl-base",
        // Cookie / consent (OneTrust).
        "#onetrust-consent-sdk",
        "#onetrust-banner-sdk",
        "#onetrust-pc-sdk",
        ".onetrust-pc-dark-filter",
        // Chat widget, skip links, authoring placeholders.
        "#poly-ai-chat",
        "#skip",
        "#skipToMainContent",
        "a#mainContent",
        ".cq-placeholder"
      ]);
    }
    if (hookName === "afterTransform") {
      flattenCenteredContent(element);
      element.querySelectorAll("a[id]:not([href])").forEach((a) => {
        if (!a.textContent.trim() && !a.querySelector("img, picture")) a.remove();
      });
      WebImporter.DOMUtils.remove(element, [
        "iframe",
        "script",
        "style",
        "noscript",
        "link",
        "meta",
        "header",
        "footer",
        "nav"
      ]);
      element.querySelectorAll('img[src*="pdscrb.com"], img[src*="doubleclick.net"], img[width="1"][height="1"]').forEach((img) => {
        const wrapper = img.closest("p") || img.closest("picture") || img;
        wrapper.remove();
      });
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          if (attr.name.startsWith("data-cmp-") || attr.name.startsWith("data-analytics") || attr.name.startsWith("data-tracking") || attr.name === "onclick") {
            el.removeAttribute(attr.name);
          }
        });
      });
    }
  }

  // tools/importer/transformers/roberthalf-dm-images.js
  var EMPTY_ALT_SENTINEL = "Image without alt text";
  function detectDynamicMediaUrl(urlStr) {
    if (typeof urlStr !== "string") return false;
    if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
    let u;
    try {
      u = new URL(urlStr, "https://x/");
    } catch (e) {
      return false;
    }
    if (u.pathname.startsWith("/is/image/")) return "scene7";
    if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname) && u.pathname.startsWith("/adobe/assets/urn:")) {
      return "dm-openapi";
    }
    return false;
  }
  function isDynamicMediaImageUrl(urlStr) {
    const family = detectDynamicMediaUrl(urlStr);
    if (family !== "dm-openapi") return family === "scene7";
    const { pathname } = new URL(urlStr, "https://x/");
    return /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(pathname) && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(pathname);
  }
  function absolutize(src) {
    if (!src) return src;
    return src.startsWith("//") ? `https:${src}` : src;
  }
  function isSoleContent(anchor, img) {
    const clone = anchor.cloneNode(true);
    clone.querySelectorAll("img, picture, source").forEach((n) => n.remove());
    if (clone.textContent.trim() !== "") return false;
    return anchor.querySelectorAll("img").length === 1 && anchor.contains(img);
  }
  function transform2(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    const document = element.ownerDocument;
    [...element.querySelectorAll("img")].forEach((img) => {
      const src = absolutize(img.getAttribute("src") || "");
      if (!isDynamicMediaImageUrl(src)) return;
      const alt = (img.getAttribute("alt") || "").trim();
      const picture = img.closest("picture");
      const node = picture || img;
      const anchor = img.closest("a");
      if (anchor) {
        if (!isSoleContent(anchor, img)) {
          console.warn(`[roberthalf-dm-images] skipping DM image inside mixed-content link: ${src}`);
          return;
        }
        anchor.setAttribute("title", src);
        anchor.textContent = alt || EMPTY_ALT_SENTINEL;
        return;
      }
      const a = document.createElement("a");
      a.setAttribute("href", src);
      if (alt) a.setAttribute("title", alt);
      a.textContent = src;
      node.replaceWith(a);
    });
  }

  // tools/importer/transformers/roberthalf-sections.js
  var MARKER_ATTR = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (let i = 0; i < selectors.length; i += 1) {
      const sel = selectors[i];
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform3(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections || [];
    if (sections.length < 2) return;
    const document = element.ownerDocument;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el) continue;
        if (i > 0 || section.style) {
          const hr = document.createElement("hr");
          if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
          if (i === 0) hr.setAttribute("data-excat-first-section", "true");
          el.parentNode.insertBefore(hr, el);
        }
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER_ATTR}="${section.id}"]`);
        if (!marker) continue;
        const target = marker.nextElementSibling && marker.nextElementSibling.tagName !== "HR" ? marker.nextElementSibling : marker;
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        target.after(metadata);
        if (marker.hasAttribute("data-excat-first-section")) {
          marker.remove();
        } else {
          marker.removeAttribute(MARKER_ATTR);
        }
      }
    }
  }

  // tools/importer/import-find-jobs.js
  var PAGE_TEMPLATE = {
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
          '.cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards > [slot="headline"]',
          '.cmp-rhcl-stacking-cards-block-wrapper:has(rhcl-action-card) rhcl-block-stacking-cards > [slot="copy"]'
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
  var parsers = {
    "columns-job-search": parse,
    "columns-steps": parse2,
    "cards-link-list": parse3,
    "carousel-testimonial": parse4,
    "cards-contained": parse5,
    "columns-media-split": parse6,
    "cards-scroller": parse7,
    "accordion-faq": parse8
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_find_jobs_default = {
    // Runs on the live (hydrated) page before the importer re-parses its HTML: the cleanup restores
    // content the rhcl-* components moved into shadow roots (action-card links, FAQ answers).
    // Running the cleanup again later is safe.
    onLoad: ({ document }) => {
      if (!CATALOG) transform("beforeTransform", document.body, { document, template: PAGE_TEMPLATE });
    },
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_find_jobs_exports);
})();
