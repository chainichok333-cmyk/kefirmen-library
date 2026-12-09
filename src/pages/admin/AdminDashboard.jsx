import { AlertTriangle, BookOpen, Repeat, Wallet } from 'lucide-react';
import { adminApi } from '../../api/admin';
import { PageLoader } from '../../components/Spinner';
import useFetch from '../../hooks/useFetch';
import { formatMoney } from '../../utils/format';

export default function AdminDashboard() {
  const { data, loading } = useFetch(() => adminApi.stats(), []);
  if (loading) return <PageLoader />;
  if (!data) return null;

  const cards = [
    [BookOpen, 'Всего книг', data.totalBooks],
    [Repeat, 'Выдано сейчас', data.activeLoans],
    [AlertTriangle, 'Должников', data.debtors],
    [Wallet, 'Неоплаченные штрафы', formatMoney(data.unpaidFines)],
  ];
  const max = Math.max(1, ...data.loansByDay.map((d) => d.count));

  return (
    <>
      <h1 className="page-title">Дашборд</h1>
      <div className="stat-cards">
        {cards.map(([Icon, label, value]) => (
          <div key={label} className="card stat-card">
            <span className="round">
              <Icon size={18} />
            </span>
            <b>{value}</b>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <section className="card">
        <h3>Выдачи за последние 7 дней</h3>
        <div className="bars" role="img" aria-label="График выдач по дням">
          {data.loansByDay.map((d) => (
            <div key={d.label}>
              <i style={{ height: `${(d.count / max) * 100}%` }} title={`${d.count}`} />
              <small>{d.label}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
