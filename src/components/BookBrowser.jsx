import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Filter, LayoutGrid, List, ArrowDownUp } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { booksApi, categoriesApi } from '../api/books';
import useDebounce from '../hooks/useDebounce';
import useFetch from '../hooks/useFetch';
import BookCard from './BookCard';
import SearchInput from './SearchInput';
import SidePanel from './SidePanel';
import EmptyState from './EmptyState';
import Pagination from './Pagination';

const PAGE_SIZE = 9;
const SORTS = [
  ['title', 'По названию'],
  ['date', 'По дате добавления'],
  ['popular', 'По популярности'],
];

export default function BookBrowser({ title, defaultSort = 'title' }) {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? defaultSort;
  const page = Number(params.get('page') ?? 1);
  const [search, setSearch] = useState(params.get('search') ?? '');
  const [view, setView] = useState('grid');
  const debounced = useDebounce(search, 400);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: 1, ...patch }).forEach(([k, v]) =>
      v ? next.set(k, v) : next.delete(k),
    );
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (debounced !== (params.get('search') ?? '')) update({ search: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const { data, loading } = useFetch(
    () => booksApi.list({ search: debounced, category, sort, page, size: PAGE_SIZE }),
    [debounced, category, sort, page],
  );

  return (
    <div className="browser">
      <SidePanel title="Категории">
        <h2>Категории</h2>
        <nav>
          {[
            { id: '', name: 'Все категории' },
            ...(Array.isArray(categories) ? categories : []),
          ].map((c) => (
            <button
              key={c.id}
              className={String(c.id) === category ? 'side-item active' : 'side-item'}
              onClick={() => update({ category: c.id })}
            >
              {c.name} <ChevronRight size={14} />
            </button>
          ))}
        </nav>
        <h3>Вид карточек</h3>
        <div className="view-switch">
          <button
            className={view === 'grid' ? 'active' : ''}
            aria-label="Сетка"
            onClick={() => setView('grid')}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            className={view === 'list' ? 'active' : ''}
            aria-label="Список"
            onClick={() => setView('list')}
          >
            <List size={18} />
          </button>
        </div>
      </SidePanel>

      <section>
        <div className="toolbar">
          <SearchInput
            className="grow"
            value={search}
            onChange={setSearch}
            placeholder="Поиск по названию или автору..."
          />
          <div className="input-wrap select-wrap">
            <ArrowDownUp size={16} />
            <select
              aria-label="Сортировка"
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              {SORTS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
          <div className="input-wrap select-wrap">
            <Filter size={16} />
            <select
              aria-label="Категория"
              value={category}
              onChange={(e) => update({ category: e.target.value })}
            >
              <option value="">Все категории</option>
              {Array.isArray(categories) &&
                categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        <h2 className="section-title">{title}</h2>
        {loading ? (
          <div className={view === 'grid' ? 'books-grid' : 'books-list'}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="skeleton" />
            ))}
          </div>
        ) : Array.isArray(data?.items) && data.items.length ? (
          <div className={view === 'grid' ? 'books-grid' : 'books-list'}>
            {data.items.map((b) => (
              <BookCard key={b.id} book={b} list={view === 'list'} />
            ))}
          </div>
        ) : (
          <EmptyState text="По вашему запросу ничего не найдено" />
        )}
        <Pagination page={page} pages={data?.pages ?? 1} onChange={(n) => update({ page: n })} />
      </section>
    </div>
  );
}
