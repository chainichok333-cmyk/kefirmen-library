import { useState } from 'react';
import { Bookmark, BookOpenText, FileText, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import BookCover from './BookCover';

export default function BookCard({ book, list = false }) {
  const [saved, setSaved] = useState(false);
  return (
    <article className={list ? 'book-card book-card-list' : 'book-card'}>
      <Link to={`/books/${book.id}`} aria-label={book.title}>
        <BookCover book={book} />
      </Link>
      <div className="book-info">
        <div className="book-head">
          <div>
            <h3>
              <Link to={`/books/${book.id}`}>{book.title}</Link>
            </h3>
            <p className="muted">{book.author}</p>
          </div>
          <button
            className={saved ? 'icon-btn saved' : 'icon-btn'}
            aria-pressed={saved}
            aria-label="В закладки"
            onClick={() => setSaved(!saved)}
          >
            <Bookmark size={16} />
          </button>
        </div>
        <span className="chip">{book.category}</span>
        <p className="meta">
          <FileText size={13} /> {book.pages} стр.
          <span className={book.available ? 'avail' : 'avail none'}>
            {book.available ? `Свободно: ${book.available}` : 'Все выданы'}
          </span>
        </p>
        <div className="book-foot">
          <span className="rating">
            <Star size={14} fill="currentColor" /> {book.rating}
          </span>
          <Link className="btn btn-soft btn-sm" to={`/books/${book.id}/read`}>
            <BookOpenText size={14} /> Читать онлайн
          </Link>
        </div>
      </div>
    </article>
  );
}
