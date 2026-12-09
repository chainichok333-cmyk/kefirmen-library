import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Builds [1, 2, 3, '…', 26594]-style page lists: first, last and the neighbours of the current page. */
export function getPageItems(page, pages) {
  const visible = new Set([1, 2, 3, pages, page - 1, page, page + 1]);
  const sorted = [...visible].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const items = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) items.push(n - sorted[i - 1] === 2 ? n - 1 : '…');
    items.push(n);
  });
  return items;
}

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const go = (n) => {
    onChange(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <nav className="pagination" aria-label="Страницы">
      <button disabled={page === 1} onClick={() => go(page - 1)} aria-label="Предыдущая страница">
        <ChevronLeft size={16} /> <span className="hide-sm">Назад</span>
      </button>
      {getPageItems(page, pages).map((n, i) =>
        n === '…' ? (
          <span key={`gap-${i}`} className="gap" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={n}
            className={n === page ? 'active' : ''}
            aria-current={n === page ? 'page' : undefined}
            aria-label={`Страница ${n}`}
            onClick={() => go(n)}
          >
            {n}
          </button>
        ),
      )}
      <button
        disabled={page === pages}
        onClick={() => go(page + 1)}
        aria-label="Следующая страница"
      >
        <span className="hide-sm">Вперёд</span> <ChevronRight size={16} />
      </button>
    </nav>
  );
}
