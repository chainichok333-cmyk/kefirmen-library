import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <div className="status-page">
      <h1>403</h1>
      <p>У вас нет доступа к этой странице</p>
      <Link className="btn btn-primary" to="/">
        На главную
      </Link>
    </div>
  );
}
