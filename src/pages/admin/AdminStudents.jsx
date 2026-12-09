import { useState } from 'react';
import { Ban, CheckCircle2, Eye, Plus } from 'lucide-react';
import { adminApi } from '../../api/admin';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import LoanBadge from '../../components/LoanBadge';
import Modal, { ConfirmModal } from '../../components/Modal';
import SearchInput from '../../components/SearchInput';
import { PageLoader } from '../../components/Spinner';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../store/ToastContext';
import { formatDate, formatMoney } from '../../utils/format';
import { email, hasErrors, minLength, required } from '../../utils/validators';

function StudentForm({ onClose, onSaved }) {
  const toast = useToast();
  const [values, setValues] = useState({ fullName: '', email: '', group: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {
      fullName: required(values.fullName),
      email: email(values.email),
      group: required(values.group),
      password: minLength(values.password, 6),
    };
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      await adminApi.createStudent(values);
      toast.success('Студент добавлен');
      onSaved();
    } catch {
      setBusy(false);
    }
  };

  return (
    <Modal title="Новый студент" onClose={onClose}>
      <form onSubmit={onSubmit} noValidate>
        <Field
          label="ФИО"
          name="fullName"
          value={values.fullName}
          onChange={onChange}
          error={errors.fullName}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={onChange}
          error={errors.email}
        />
        <Field
          label="Группа"
          name="group"
          value={values.group}
          onChange={onChange}
          error={errors.group}
        />
        <Field
          label="Временный пароль"
          name="password"
          type="text"
          value={values.password}
          onChange={onChange}
          error={errors.password}
        />
        <div className="modal-actions">
          <Button type="button" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" variant="primary" loading={busy}>
            Добавить
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function StudentCard({ id, onClose }) {
  const { data, loading } = useFetch(() => adminApi.student(id), [id]);
  return (
    <Modal title="Карточка студента" onClose={onClose} wide>
      {loading || !data ? (
        <PageLoader />
      ) : (
        <>
          <p>
            <strong>{data.fullName}</strong> · {data.email} · {data.group}
          </p>
          <h3>Книги на руках</h3>
          {data.active.length ? (
            data.active.map((l) => (
              <p key={l.id} className="line">
                {l.book.title}{' '}
                <span>
                  до {formatDate(l.dueAt)} <LoanBadge dueAt={l.dueAt} />
                </span>
              </p>
            ))
          ) : (
            <p className="muted">У студента нет книг на руках</p>
          )}
          <h3>История выдач</h3>
          {data.history.length ? (
            data.history.map((l) => (
              <p key={l.id} className="line">
                {l.book.title}{' '}
                <span>
                  {formatDate(l.issuedAt)} — {formatDate(l.returnedAt)}
                  {l.fine ? ` · штраф ${formatMoney(l.fine)}` : ''}
                </span>
              </p>
            ))
          ) : (
            <p className="muted">История пуста</p>
          )}
        </>
      )}
    </Modal>
  );
}

export default function AdminStudents() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 400);
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, loading, reload } = useFetch(
    () => adminApi.students({ search: debounced }),
    [debounced],
  );

  const onToggle = async () => {
    setBusy(true);
    try {
      await adminApi.setBlocked(toggling.id, !toggling.blocked);
      toast.success(toggling.blocked ? 'Студент разблокирован' : 'Студент заблокирован');
      setToggling(null);
      reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Студенты</h1>
        <Button variant="primary" onClick={() => setAdding(true)}>
          <Plus size={16} /> Добавить студента
        </Button>
      </div>
      <div className="toolbar">
        <SearchInput
          className="grow"
          label="Поиск студентов"
          value={search}
          onChange={setSearch}
          placeholder="Поиск по ФИО или email..."
        />
      </div>
      {loading ? (
        <PageLoader />
      ) : !data?.length ? (
        <EmptyState text="По вашему запросу ничего не найдено" />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>ФИО</th>
                <th>Email</th>
                <th>Группа</th>
                <th>Статус</th>
                <th className="right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id}>
                  <td>{s.fullName}</td>
                  <td>{s.email}</td>
                  <td>{s.group}</td>
                  <td>
                    <span className={s.blocked ? 'due due-red' : 'due due-green'}>
                      {s.blocked ? 'Заблокирован' : 'Активен'}
                    </span>
                  </td>
                  <td className="right actions">
                    <button
                      className="icon-btn"
                      aria-label="Карточка"
                      onClick={() => setViewing(s.id)}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="icon-btn"
                      aria-label={s.blocked ? 'Разблокировать' : 'Заблокировать'}
                      onClick={() => setToggling(s)}
                    >
                      {s.blocked ? <CheckCircle2 size={16} /> : <Ban size={16} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && (
        <StudentForm
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            reload();
          }}
        />
      )}
      {viewing && <StudentCard id={viewing} onClose={() => setViewing(null)} />}
      {toggling && (
        <ConfirmModal
          danger={!toggling.blocked}
          loading={busy}
          title={toggling.blocked ? 'Разблокировать студента?' : 'Заблокировать студента?'}
          text={toggling.fullName}
          confirmLabel={toggling.blocked ? 'Разблокировать' : 'Заблокировать'}
          onClose={() => setToggling(null)}
          onConfirm={onToggle}
        />
      )}
    </>
  );
}
