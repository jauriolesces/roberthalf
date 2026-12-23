const HEADING = /^H[1-6]$/;

function isMediaOnly(el) {
  return !!el.querySelector?.('picture, img') && el.textContent.trim() === '';
}

/**
 * Split a column's flat content into feature items. A heading starts a new
 * item; an icon (picture-only paragraph) right before a heading belongs to it.
 */
function buildFeatures(cell) {
  const list = document.createElement('div');
  list.className = 'columns-features-list';
  let current = null;
  let pendingIcon = null;

  const newItem = () => {
    current = document.createElement('div');
    current.className = 'columns-features-item';
    const text = document.createElement('div');
    text.className = 'columns-features-item-text';
    current.append(text);
    list.append(current);
    return current;
  };

  const leading = [];
  [...cell.children].forEach((el) => {
    if (isMediaOnly(el) || el.tagName === 'PICTURE') {
      if (pendingIcon) leading.push(pendingIcon);
      pendingIcon = el;
      return;
    }
    if (HEADING.test(el.tagName)) {
      newItem();
      if (pendingIcon) {
        const icon = document.createElement('div');
        icon.className = 'columns-features-item-icon';
        icon.append(pendingIcon);
        current.prepend(icon);
        current.classList.add('has-icon');
        pendingIcon = null;
      }
      current.lastElementChild.append(el);
      return;
    }
    const place = (node) => {
      if (current) current.lastElementChild.append(node);
      else leading.push(node);
    };
    if (pendingIcon) {
      place(pendingIcon);
      pendingIcon = null;
    }
    place(el);
  });
  if (pendingIcon) {
    if (current) current.lastElementChild.append(pendingIcon);
    else leading.push(pendingIcon);
  }

  // no headings at all: leave the cell as-is
  if (!list.children.length) return false;

  cell.textContent = '';
  if (leading.length) {
    const intro = document.createElement('div');
    intro.className = 'columns-features-intro';
    intro.append(...leading);
    cell.append(intro);
  }
  cell.append(list);
  return true;
}

/**
 * Columns Features: one row, [illustration | feature list]. Each feature is
 * an optional icon followed by a heading and paragraph.
 * @param {Element} block
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? firstRow.children.length : 0;
  block.classList.add(`columns-features-${cols}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-features-row');
    [...row.children].forEach((cell) => {
      if (isMediaOnly(cell)) {
        cell.classList.add('columns-features-media');
        return;
      }
      if (buildFeatures(cell)) {
        cell.classList.add('columns-features-content');
      } else {
        cell.classList.add('columns-features-text');
      }
    });
  });
}
