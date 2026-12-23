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

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/hero-full-bleed.js
  function parse(element, { document }) {
    const picture = element.querySelector("picture");
    const srcImg = (picture || element).querySelector("img");
    const imageFrag = document.createDocumentFragment();
    if (srcImg && srcImg.getAttribute("src")) {
      if (!srcImg.hasAttribute("alt")) srcImg.setAttribute("alt", "");
      imageFrag.appendChild(document.createComment(" field:image "));
      imageFrag.appendChild(picture || srcImg);
    }
    const textFrag = document.createDocumentFragment();
    const textNodes = [];
    const headline = element.querySelector('[slot="headline"], h1, h2');
    if (headline) {
      const h1 = document.createElement("h1");
      h1.innerHTML = headline.innerHTML.trim();
      textNodes.push(h1);
    } else if (element.getAttribute("component-title")) {
      const h1 = document.createElement("h1");
      h1.textContent = element.getAttribute("component-title");
      textNodes.push(h1);
    }
    const copy = element.querySelector('[slot="copy"], rhcl-typography');
    if (copy && copy.textContent.trim()) {
      const p = document.createElement("p");
      p.textContent = copy.textContent.trim();
      textNodes.push(p);
    }
    const ctas = [];
    ["primary", "secondary"].forEach((kind) => {
      const label = (element.getAttribute(`${kind}-cta-label`) || "").trim();
      const href = (element.getAttribute(`${kind}-cta-destination`) || "").trim();
      if (label && href) ctas.push({ kind, label, href });
    });
    if (!ctas.length) {
      [...element.querySelectorAll("a[href]")].forEach((a, i) => {
        const label = a.textContent.trim();
        if (label) ctas.push({ kind: i === 0 ? "primary" : "secondary", label, href: a.getAttribute("href") });
      });
    }
    ctas.forEach(({ kind, label, href }) => {
      const p = document.createElement("p");
      const wrap = document.createElement(kind === "primary" ? "strong" : "em");
      const a = document.createElement("a");
      a.setAttribute("href", href);
      a.textContent = label;
      wrap.appendChild(a);
      p.appendChild(wrap);
      textNodes.push(p);
    });
    if (textNodes.length) {
      textFrag.appendChild(document.createComment(" field:text "));
      textNodes.forEach((n) => textFrag.appendChild(n));
    }
    const cells = [[imageFrag], [textFrag]];
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-full-bleed", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-scroller.js
  function parse2(element, { document }) {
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

  // tools/importer/parsers/cards-stats.js
  function parse3(element, { document }) {
    const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
    if (heading) {
      const h2 = document.createElement("h2");
      h2.textContent = heading.textContent.trim();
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
      const textFrag = document.createDocumentFragment();
      const textNodes = [];
      const valueEl = card.querySelector('[slot="headline"], h2, h3, h4');
      const value = valueEl && valueEl.textContent.trim() || (card.getAttribute("component-title") || "").trim();
      if (value) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = value;
        p.appendChild(strong);
        textNodes.push(p);
      }
      const copyEl = card.querySelector('[slot="copy"]') || card.querySelector("span");
      if (copyEl && copyEl.textContent.trim()) {
        const paras = Array.from(copyEl.querySelectorAll("p")).filter((p) => p.textContent.trim());
        if (paras.length) {
          paras.forEach((para) => {
            const p = document.createElement("p");
            p.innerHTML = para.innerHTML.trim();
            textNodes.push(p);
          });
        } else {
          const p = document.createElement("p");
          p.textContent = copyEl.textContent.trim();
          textNodes.push(p);
        }
      } else if (card.getAttribute("copy")) {
        const p = document.createElement("p");
        p.textContent = card.getAttribute("copy").trim();
        textNodes.push(p);
      }
      if (textNodes.length) {
        textFrag.appendChild(document.createComment(" field:text "));
        textNodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-stats", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-features.js
  function parse4(element, { document }) {
    const mediaCell = [];
    const srcImg = element.querySelector(':scope > img, img[slot="accent-image"]') || Array.from(element.querySelectorAll("img")).find((img) => !img.closest("rhcl-content-card"));
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document.createElement("img");
      img.setAttribute("src", srcImg.getAttribute("src"));
      img.setAttribute("alt", srcImg.getAttribute("alt") || "");
      mediaCell.push(img);
    }
    const featureCell = [];
    Array.from(element.querySelectorAll("rhcl-content-card")).forEach((card) => {
      const headEl = card.querySelector('[slot="headline"], h2, h3, h4');
      const title = headEl && headEl.textContent.trim() || (card.getAttribute("component-title") || "").trim();
      if (title) {
        const level = headEl && /^H[1-6]$/.test(headEl.tagName) ? headEl.tagName.toLowerCase() : "h3";
        const h = document.createElement(level);
        h.textContent = title;
        featureCell.push(h);
      }
      const copyEl = card.querySelector('[slot="copy"]') || card.querySelector("span");
      const copy = copyEl && copyEl.textContent.trim() || (card.getAttribute("copy") || "").trim();
      if (copy) {
        const p = document.createElement("p");
        p.textContent = copy;
        featureCell.push(p);
      }
    });
    const cells = [[mediaCell, featureCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-features", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-media-right.js
  var IMAGE_FIELDS = ["content_image", "content_image2", "content_image3"];
  function parse5(element, { document }) {
    const heading = element.querySelector(':scope > h2, :scope > [slot="headline"]');
    const headingText = heading && heading.textContent.trim() || (element.getAttribute("component-title") || "").trim();
    if (headingText) {
      const h2 = document.createElement("h2");
      h2.textContent = headingText;
      element.before(h2);
    }
    const items = Array.from(element.querySelectorAll("rhcl-tab-item"));
    const cells = [];
    items.forEach((item) => {
      const labelEl = item.querySelector(':scope > span[slot="label"]') || Array.from(item.querySelectorAll(":scope > span")).find((s) => !s.className && s.getAttribute("slot") !== "legal-copy");
      const label = (item.getAttribute("label") || "").trim() || (labelEl ? labelEl.textContent.trim() : "");
      const titleFrag = document.createDocumentFragment();
      if (label) {
        titleFrag.appendChild(document.createComment(" field:title "));
        titleFrag.appendChild(document.createTextNode(label));
      }
      const contentFrag = document.createDocumentFragment();
      const imgs = Array.from(item.querySelectorAll("img")).filter((img) => img.getAttribute("src"));
      imgs.slice(0, IMAGE_FIELDS.length).forEach((srcImg, i) => {
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        contentFrag.appendChild(document.createComment(` field:${IMAGE_FIELDS[i]} `));
        contentFrag.appendChild(img);
      });
      const rich = [];
      const copyEl = item.querySelector(':scope > [slot="copy"], :scope > rhcl-typography');
      if (copyEl && copyEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = copyEl.textContent.trim();
        rich.push(p);
      }
      const list = item.querySelector("rhcl-content-list");
      if (list) {
        const listHeadline = (list.getAttribute("headline") || list.getAttribute("component-title") || "").trim();
        if (listHeadline) {
          const p = document.createElement("p");
          const strong = document.createElement("strong");
          strong.textContent = listHeadline;
          p.appendChild(strong);
          rich.push(p);
        }
        const links = Array.from(list.querySelectorAll("rhcl-content-list-item a[href], a[href]")).filter((a, i, arr) => arr.indexOf(a) === i && a.textContent.trim());
        if (links.length) {
          const ul = document.createElement("ul");
          links.forEach((src) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.setAttribute("href", src.getAttribute("href"));
            a.textContent = src.textContent.trim();
            li.appendChild(a);
            ul.appendChild(li);
          });
          rich.push(ul);
        }
      }
      const cta = item.querySelector(':scope > a[slot="cta"]') || Array.from(item.querySelectorAll(":scope > a[href]")).find((a) => a.textContent.trim());
      if (cta) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", cta.getAttribute("href"));
        a.textContent = cta.textContent.trim();
        p.appendChild(a);
        rich.push(p);
      }
      const legal = item.querySelector(':scope > [slot="legal-copy"], :scope > span.rhcl-typography--quote2');
      if (legal && legal.textContent.trim()) {
        const p = document.createElement("p");
        const em = document.createElement("em");
        em.textContent = legal.textContent.trim();
        p.appendChild(em);
        rich.push(p);
      }
      if (rich.length) {
        contentFrag.appendChild(document.createComment(" field:content_richtext "));
        rich.forEach((n) => contentFrag.appendChild(n));
      }
      cells.push([titleFrag, contentFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-media-right", cells });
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
  function parse6(element, { document }) {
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

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-full-bleed": parse,
    "cards-scroller": parse2,
    "cards-stats": parse3,
    "columns-features": parse4,
    "tabs-media-right": parse5,
    "carousel-testimonial": parse6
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
  var import_home_default = {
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
  return __toCommonJS(import_home_exports);
})();
