import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Maximize2, Minus, Plus, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { booksApi } from '../api/books';
import BookCover from '../components/BookCover';
import SidePanel from '../components/SidePanel';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Spinner';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';

const ZOOM_STEPS = [50, 75, 100, 125, 150, 200];

export default function Reader() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { data: book, loading } = useFetch(() => booksApi.byId(id), [id]);
  const progressKey = `kf_progress_${user.id}_${id}`;
  const [page, setPage] = useState(() => Number(localStorage.getItem(progressKey)) || 1);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [bookmarks, setBookmarks] = useState(() =>
    JSON.parse(localStorage.getItem(`${progressKey}_marks`) ?? '[]'),
  );

  const goTo = useCallback(
    (n) => {
      if (!book) return;
      const next = Math.min(Math.max(1, n), book.pages);
      setPage(next);
      localStorage.setItem(progressKey, next);
    },
    [book, progressKey],
  );

  const addBookmark = useCallback(() => {
    setBookmarks((list) => {
      const next = [...new Set([...list, page])];
      localStorage.setItem(`${progressKey}_marks`, JSON.stringify(next));
      return next;
    });
    toast.success(`Закладка добавлена: стр. ${page}`);
  }, [page, progressKey, toast]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        addBookmark();
      }
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') goTo(page + 1);
      if (e.key === 'ArrowLeft') goTo(page - 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [addBookmark, goTo, page]);

  if (loading) return <PageLoader />;
  if (!book) return <EmptyState text="Книга не найдена" />;
  const percent = Math.round((page / book.pages) * 100);

  return (
    <div className="reader">
      <SidePanel title="Содержание и закладки" className="reader-side">
        <Link className="back" to={`/books/${book.id}`}>
          <ArrowLeft size={15} /> Назад к книге
        </Link>
        <div className="reader-book">
          <BookCover book={book} size="sm" />
          <div>
            <h2>{book.title}</h2>
            <p className="muted">{book.author}</p>
            <span className="chip">{book.category}</span>
            <p className="meta">
              {book.pages} стр.{' '}
              <span className="rating">
                <Star size={13} fill="currentColor" /> {book.rating}
              </span>
            </p>
          </div>
        </div>
        <div className="progress-row">
          <span>Прогресс чтения</span>
          <span>{percent}%</span>
        </div>
        <div className="progress">
          <i style={{ width: `${percent}%` }} />
        </div>
        <small className="muted">
          {page} из {book.pages} страниц
        </small>
        <h3>Содержание</h3>
        <nav className="toc">
          {book.chapters.map((c) => (
            <button
              key={c.title}
              className={page >= c.page ? 'toc-item active' : 'toc-item'}
              onClick={() => goTo(c.page)}
            >
              {c.title} <span>{c.page}</span>
            </button>
          ))}
        </nav>
        <button className="bookmark-btn" onClick={addBookmark}>
          <Bookmark size={15} /> Добавить закладку <kbd>Ctrl + D</kbd>
        </button>
        {bookmarks.length > 0 && (
          <p className="marks">
            {bookmarks.map((n) => (
              <button key={n} className="chip" onClick={() => goTo(n)}>
                стр. {n}
              </button>
            ))}
          </p>
        )}
      </SidePanel>

      <section className="card reader-main">
        <div className="reader-toolbar">
          <div className="zoom">
            <button
              className="icon-btn"
              aria-label="Уменьшить"
              disabled={zoomIndex === 0}
              onClick={() => setZoomIndex(zoomIndex - 1)}
            >
              <Minus size={16} />
            </button>
            <span>{ZOOM_STEPS[zoomIndex]}%</span>
            <button
              className="icon-btn"
              aria-label="Увеличить"
              disabled={zoomIndex === ZOOM_STEPS.length - 1}
              onClick={() => setZoomIndex(zoomIndex + 1)}
            >
              <Plus size={16} />
            </button>
          </div>
          <button
            className="icon-btn"
            aria-label="Во весь экран"
            onClick={() => document.querySelector('.pdf-frame')?.requestFullscreen()}
          >
            <Maximize2 size={17} />
          </button>
        </div>
        <iframe
          key={`${page}-${zoomIndex}`}
          className="pdf-frame"
          title={`PDF: ${book.title}`}
          src={`${book.pdfUrl}#page=${page}&zoom=${ZOOM_STEPS[zoomIndex]}`}
        />
        <div className="reader-nav">
          <button
            className="btn btn-soft btn-sm"
            disabled={page === 1}
            onClick={() => goTo(page - 1)}
          >
            <ArrowLeft size={14} /> Предыдущая
          </button>
          <span>
            {page} / {book.pages}
          </span>
          <input
            type="range"
            aria-label="Страница"
            min={1}
            max={book.pages}
            value={page}
            onChange={(e) => goTo(Number(e.target.value))}
          />
          <button
            className="btn btn-soft btn-sm"
            disabled={page === book.pages}
            onClick={() => goTo(page + 1)}
          >
            Следующая <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
