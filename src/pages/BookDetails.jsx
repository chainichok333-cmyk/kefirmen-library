import { ArrowLeft, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { booksApi } from '../api/books';
import BookCover from '../components/BookCover';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Spinner';
import useFetch from '../hooks/useFetch';

export default function BookDetails() {
  const { id } = useParams();
  const { data: book, loading } = useFetch(() => booksApi.byId(id), [id]);

  if (loading) return <PageLoader />;
  if (!book) return <EmptyState text="Книга не найдена" />;

  return (
    <>
      <Link className="back" to="/books">
        <ArrowLeft size={16} /> Назад в каталог
      </Link>
      <article className="card book-page">
        <BookCover book={book} size="lg" />
        <div>
          <span className="chip">{book.category}</span>
          <h1>{book.title}</h1>
          <p className="muted">{book.author}</p>
          <p className="rating">
            <Star size={15} fill="currentColor" /> {book.rating} · {book.pages} стр.
          </p>
          <p>{book.description}</p>
          {book.ownerName && <p className="muted">Опубликовал: {book.ownerName}</p>}
          <p className={book.available ? 'avail' : 'avail none'}>
            {book.available
              ? `Свободно копий: ${book.available} из ${book.copies}`
              : 'Все копии сейчас выданы'}
          </p>
          <Link className="btn btn-primary" to={`/books/${book.id}/read`}>
            Читать онлайн
          </Link>
        </div>
      </article>
    </>
  );
}
