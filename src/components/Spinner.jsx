export default function Spinner({ small = false, label = 'Загрузка' }) {
  return (
    <span className={small ? 'spinner spinner-sm' : 'spinner'} role="status" aria-label={label} />
  );
}

export function PageLoader() {
  return (
    <div className="page-loader">
      <Spinner />
    </div>
  );
}
