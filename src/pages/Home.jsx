import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import BookBrowser from '../components/BookBrowser';

export default function Home() {
  return (
    <>
      <section className="banner">
        <div>
          <h1>Привет, читатель!</h1>
          <p>Открой для себя новые миры, книги и знания.</p>
          <Link to="/books" className="btn btn-soft btn-lg">
            <BookOpen size={18} /> Перейти к каталогу <ArrowRight size={16} />
          </Link>
        </div>
        <div className="banner-art" aria-hidden="true">
          <BookOpen size={120} strokeWidth={1} />
        </div>
        <div className="banner-brand">
          <strong>KEFIRMEN</strong>
          <span>Книги меняют мир.</span>
        </div>
      </section>
      <BookBrowser title="Популярные книги" defaultSort="popular" />
    </>
  );
}
