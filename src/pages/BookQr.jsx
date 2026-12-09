import { Link, useParams } from 'react-router-dom';
import { booksApi } from '../api/books';
import BookCover from '../components/BookCover';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Spinner';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../store/AuthContext';

export default function BookQr() {
  const { code } = useParams();
  const { user } = useAuth();
  const { data: book, loading } = useFetch(() => booksApi.byQr(code), [code]);

  if (loading) return <PageLoader />;
  if (!book) return <EmptyState text="Книга по этому QR-коду не найдена" />;

  return (
    <article className="card book-page">
      <BookCover book={book} size="lg" />
      <div>
        <span className="chip">{book.category}</span>
        <h1>{book.title}</h1>
        <p className="muted">{book.author}</p>
        <p>{book.description}</p>
        <p className={book.available ? 'avail' : 'avail none'}>
          {book.available
            ? `Свободно копий: ${book.available} из ${book.copies}`
            : 'Все копии сейчас выданы'}
        </p>
        {user ? (
          <Link className="btn btn-primary" to={`/books/${book.id}/read`}>
            Читать онлайн
          </Link>
        ) : (
          <Link className="btn btn-soft" to="/login">
            Войдите, чтобы читать онлайн
          </Link>
        )}
      </div>
    </article>
  );
}
