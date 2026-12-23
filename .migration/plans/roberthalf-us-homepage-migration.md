# Robert Half US Homepage Migration Plan

**Source page:** https://www.roberthalf.com/us/en
**Target:** AEM Edge Delivery Services (Universal Editor / AEM Author project `roberthalf`)

## Overview

This plan moves the Robert Half US English homepage to AEM Edge Delivery Services. The project is already linked to an AEM Author site (`/content/roberthalf`, with assets under `/content/dam/roberthalf`), so blocks will include the authoring models Universal Editor needs.

All work stays local: the page is built and checked in the local preview. Nothing is uploaded, previewed or published to AEM Author, EDS preview or live unless you ask for that separately.

## Approach

1. **Page analysis.** Load the live homepage, take desktop and mobile screenshots, and break it into sections. Typical sections are the hero/search, "hire talent / find a job" calls to action, service and solution cards, salary guide and insights promos, statistics, testimonials and the closing call to action. Each section is mapped to a block or to default content.
2. **Block mapping.** Reuse blocks from the existing library where they match at least 80%, such as hero, cards, columns, tabs and carousel. Create new variants only where needed.
3. **Block code.** Build or adapt the block JavaScript and CSS, plus the Universal Editor models, definitions and filters for each block used.
4. **Import setup.** Write parsers for each block, cleanup and section transformers, and a homepage import script. Record the selector mappings in the page template configuration.
5. **Content import.** Bundle the script and import the homepage. Then check the result: structure, images, links and metadata.
6. **Design.** Pull design tokens (fonts, colors, spacing, buttons) from the source site and style each block to match.
7. **Visual check.** Compare the migrated page with the original section by section, on desktop and mobile, and fix any differences.
8. **Header and footer (optional).** These are separate migrations. Without them, the page renders with a placeholder header and footer.

## Assumptions

- Only this one page is in scope, not a site-wide crawl or catalog.
- The page keeps its source path: `/us/en` becomes page path `us/en`.
- Dynamic features such as job search, location detection and personalization are migrated as static content or links, not rebuilt as working features.
- Images are imported from the live site's image URLs.

## Checklist

- [ ] Confirm the project type and block library (Universal Editor / AEM Author)
- [ ] Analyze https://www.roberthalf.com/us/en: screenshots, sections, block variants
- [ ] Name block variants, reusing existing library blocks where they match
- [ ] Add block and section mappings to the page template configuration
- [ ] Generate or adapt block code (JS, CSS) and Universal Editor models for each block used
- [ ] Generate import parsers and transformers
- [ ] Generate and bundle the homepage import script
- [ ] Import the homepage into the local workspace
- [ ] Check the imported content: sections, blocks, images, links, metadata
- [ ] Extract site design tokens and apply global styles
- [ ] Style each migrated block to match the original
- [ ] Compare the page with the original on desktop and mobile, and fix differences
- [ ] (Optional) Migrate the header/navigation
- [ ] (Optional) Migrate the footer
- [ ] Summarize the result and list what changed (local workspace only)

## Out of Scope (unless requested)

- Uploading to AEM Author, or previewing or publishing on EDS
- Migrating other pages, languages or regions
- Rebuilding interactive job search, chat or personalization features

---
*Execution requires Execute mode. Switch to Execute mode to start the migration.*
