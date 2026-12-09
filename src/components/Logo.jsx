import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ large = false }) {
  return (
    <Link to="/" className={large ? 'logo logo-lg' : 'logo'} aria-label="KEFIRMEN — на главную">
      <BookOpen size={large ? 52 : 40} strokeWidth={1.6} />
      <span>
        <strong>KEFIRMEN</strong>
        <small>ОНЛАЙН-БИБЛИОТЕКА</small>
      </span>
    </Link>
  );
}
