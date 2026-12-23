import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Cards Stats: one row per stat [optional image | text].
 * Text holds the value (a strong paragraph, not a heading) and a caption.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-stats-list';

  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture')) return;
    const li = document.createElement('li');
    li.className = 'cards-stats-item';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture');
      const hasText = cell.textContent.trim() !== '';
      if (!hasPicture && !hasText) {
        cell.remove();
      } else if (hasPicture && !hasText) {
        cell.className = 'cards-stats-icon';
      } else {
        cell.className = 'cards-stats-body';
      }
    });

    const body = li.querySelector('.cards-stats-body');
    if (body) {
      const first = body.firstElementChild;
      if (first) first.classList.add('cards-stats-value');
      [...body.children].slice(1).forEach((el) => el.classList.add('cards-stats-caption'));
    }

    ul.append(li);
  });

  block.textContent = '';
  block.append(ul);
}
