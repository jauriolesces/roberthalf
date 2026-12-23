# columns-job-search

Custom **columns** block. Purpose: Two columns separated by an "or" divider: a job search form (keyword + location with autocomplete, submit button, View all jobs link) and a personalized-matches panel with a 4-step vertical stepper.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: One row, two cells: [H1, intro paragraph, short paragraph = submit button label, "View all jobs" link | H2, paragraph, bullet list of steps, CTA link].

## Supported variations

No variations.

## Universal Editor fields

- Content fields derived from the block's decorate contract.

## Reuse guidance

Use where a job search entry point sits beside a secondary action. The submit label is the last short plain paragraph in the search column; the redirect base comes from the "View all jobs" link when it points at a /jobs listing (otherwise /us/en/jobs). Placeholders, labels and the autocomplete endpoint are constants in CONFIG at the top of columns-job-search.js.

## Search behaviour

- The block renders a `role="search"` form with two labelled inputs with visible floating `<label>`s (resting inside the field, floated above the value on focus or when filled; the float transition only runs under `prefers-reduced-motion: no-preference`): job title/keywords and location.
- Submit redirects to `/us/en/jobs/:location/:title` (source `search-destination`), slugified (`Boston, MA` -> `boston-ma`):
  - title + location: `/us/en/jobs/boston-ma/staff-accountant`
  - title only: `/us/en/jobs/all/staff-accountant` (source uses `all` as the any-location segment)
  - location only: `/us/en/jobs/boston-ma`
  - neither: `/us/en/jobs`
- The base path comes from the authored "View all jobs" link when it is a same-origin `/jobs` listing, so authors can repoint it; otherwise `CONFIG.destination` in `columns-job-search.js` applies.
- Location autocomplete (progressive enhancement): debounced (250 ms, 2+ characters) requests to `https://gen.api.roberthalfonline.com/auto-complete-aem/search` rendered as an ARIA 1.2 combobox + listbox (Arrow keys, Enter, Escape, Tab; result count announced via a status region). Fetch failures are swallowed and the field stays a plain text input. The endpoint currently reflects the request `Origin` in `Access-Control-Allow-Origin`; if a future CORS policy blocks the preview/live origin, the browser itself still logs the CORS rejection (that log cannot be suppressed from script) and the field silently degrades. Set `CONFIG.autocomplete.endpoint` to `''` to disable it.
- The right column's first list renders as a static vertical stepper; the first item is marked `aria-current="step"`.
- Decorative gradient squircle accents from the source are CSS background layers on the block (no markup).
- Step icons (upload, calendar, location, briefcase) are assigned by list position in CSS for the first four steps.
