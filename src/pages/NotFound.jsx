import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="status-page">
      <h1>404</h1>
      <p>Страница не найдена</p>
      <Link className="btn btn-primary" to="/">
        На главную
      </Link>
    </div>
  );
}
