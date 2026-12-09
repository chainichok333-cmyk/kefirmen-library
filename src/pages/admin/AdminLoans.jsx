import { useState } from 'react';
import { Download } from 'lucide-react';
import { adminApi } from '../../api/admin';
import { booksApi } from '../../api/books';
import Button from '../../components/Button';
import SearchInput from '../../components/SearchInput';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import LoanBadge from '../../components/LoanBadge';
import { ConfirmModal } from '../../components/Modal';
import { PageLoader } from '../../components/Spinner';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../store/ToastContext';
import { exportCsv, formatDate, formatMoney } from '../../utils/format';
import { hasErrors, positiveInt, required } from '../../utils/validators';

function IssueForm({ onIssued }) {
  const toast = useToast();
  const [studentSearch, setStudentSearch] = useState('');
  const debounced = useDebounce(studentSearch, 400);
  const [values, setValues] = useState({ studentId: '', bookId: '', days: 14 });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const { data: students } = useFetch(() => adminApi.students({ search: debounced }), [debounced]);
  const { data: books, reload: reloadBooks } = useFetch(
    () => booksApi.list({ available: true, size: 100 }),
    [],
  );
  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {
      studentId: required(values.studentId, 'Выберите студента'),
      bookId: required(values.bookId, 'Выберите книгу'),
      days: positiveInt(values.days),
    };
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      await adminApi.issueLoan(values);
      toast.success('Книга выдана');
      setValues({ ...values, bookId: '' });
      reloadBooks();
      onIssued();
    } catch {
      /* the error toast is shown by the API client */
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form-grid" onSubmit={onSubmit} noValidate>
      <Field label="Поиск студента" name="studentSearch">
        <SearchInput
          value={studentSearch}
          onChange={setStudentSearch}
          placeholder="ФИО или email"
          label="Поиск студента"
        />
      </Field>
      <Field label="Студент" name="studentId" error={errors.studentId}>
        <select id="studentId" name="studentId" value={values.studentId} onChange={onChange}>
          <option value="">Выберите студента</option>
          {students
            ?.filter((s) => !s.blocked)
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.group})
              </option>
            ))}
        </select>
      </Field>
      <Field label="Книга (только доступные)" name="bookId" error={errors.bookId}>
        <select id="bookId" name="bookId" value={values.bookId} onChange={onChange}>
          <option value="">Выберите книгу</option>
          {books?.items.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} — свободно {b.available}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Срок, дней"
        name="days"
        type="number"
        min="1"
        value={values.days}
        onChange={onChange}
        error={errors.days}
      />
      <div className="modal-actions span-2">
        <Button type="submit" variant="primary" loading={busy}>
          Выдать книгу
        </Button>
      </div>
    </form>
  );
}

export default function AdminLoans() {
  const toast = useToast();
  const [tab, setTab] = useState('active');
  const [returning, setReturning] = useState(null);
  const [busy, setBusy] = useState(false);
  const active = useFetch(() => adminApi.loans(), []);
  const debtors = useFetch(() => adminApi.debtors(), []);
  const reloadAll = () => {
    active.reload();
    debtors.reload();
  };

  const act = async (action, message) => {
    setBusy(true);
    try {
      const result = await action();
      toast.success(typeof message === 'function' ? message(result) : message);
      setReturning(null);
      reloadAll();
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    ['active', 'Активные выдачи'],
    ['debtors', 'Должники'],
    ['issue', 'Выдать книгу'],
  ];
  const list = tab === 'active' ? active : debtors;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Выдача и возврат</h1>
        {tab === 'active' && active.data?.length > 0 && (
          <Button
            onClick={() =>
              exportCsv('loans.csv', [
                ['Студент', 'Книга', 'Выдана', 'Срок', 'Штраф'],
                ...active.data.map((l) => [
                  l.student.fullName,
                  l.book.title,
                  formatDate(l.issuedAt),
                  formatDate(l.dueAt),
                  l.fine,
                ]),
              ])
            }
          >
            <Download size={15} /> CSV
          </Button>
        )}
      </div>
      <div className="tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? 'active' : ''}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'issue' && (
        <IssueForm
          onIssued={() => {
            reloadAll();
            setTab('active');
          }}
        />
      )}
      {tab !== 'issue' &&
        (list.loading ? (
          <PageLoader />
        ) : !list.data?.length ? (
          <EmptyState text={tab === 'active' ? 'Активных выдач нет' : 'Должников нет'} />
        ) : (
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Студент</th>
                  <th>Книга</th>
                  <th>Срок возврата</th>
                  <th>Штраф</th>
                  <th className="right">Действия</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((l) => (
                  <tr key={l.id}>
                    <td>{l.student.fullName}</td>
                    <td>{l.book.title}</td>
                    <td>
                      {formatDate(l.dueAt)} {!l.returnedAt && <LoanBadge dueAt={l.dueAt} />}
                    </td>
                    <td>{l.fine ? <span className="fine">{formatMoney(l.fine)}</span> : '—'}</td>
                    <td className="right actions">
                      {tab === 'active' && (
                        <Button size="sm" onClick={() => setReturning(l)}>
                          Принять возврат
                        </Button>
                      )}
                      {tab === 'debtors' && (
                        <Button
                          variant="primary"
                          onClick={() =>
                            act(() => adminApi.payFine(l.id), 'Штраф отмечен как оплаченный')
                          }
                        >
                          Штраф оплачен
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      {returning && (
        <ConfirmModal
          loading={busy}
          title="Принять возврат?"
          text={`«${returning.book.title}» — ${returning.student.fullName}`}
          confirmLabel="Принять возврат"
          onClose={() => setReturning(null)}
          onConfirm={() =>
            act(
              () => adminApi.returnLoan(returning.id),
              (loan) =>
                loan.fine
                  ? `Книга возвращена. Штраф: ${formatMoney(loan.fine)}`
                  : 'Книга возвращена',
            )
          }
        />
      )}
    </>
  );
}
