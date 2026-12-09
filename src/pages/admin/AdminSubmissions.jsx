import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { submissionsApi } from '../../api/submissions';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import Modal, { ConfirmModal } from '../../components/Modal';
import { PageLoader } from '../../components/Spinner';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../store/ToastContext';
import { formatDate } from '../../utils/format';
import { STATUSES } from '../Publish';
import { required } from '../../utils/validators';

export default function AdminSubmissions() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(() => submissionsApi.all(), []);
  const [approving, setApproving] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action, message, close) => {
    setBusy(true);
    try {
      await action();
      toast.success(message);
      close(null);
      reload();
    } finally {
      setBusy(false);
    }
  };

  const onReject = (e) => {
    e.preventDefault();
    const found = required(reason, 'Укажите причину отказа');
    setError(found);
    if (!found)
      run(
        () => submissionsApi.reject(rejecting.id, reason.trim()),
        'Книга отклонена',
        setRejecting,
      );
  };

  return (
    <>
      <h1 className="page-title">Модерация книг</h1>
      {loading ? (
        <PageLoader />
      ) : !data?.length ? (
        <EmptyState text="Заявок на публикацию нет" />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Книга</th>
                <th>Автор</th>
                <th>Загрузил</th>
                <th>Дата</th>
                <th>Статус</th>
                <th className="right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id}>
                  <td>{s.title}</td>
                  <td>{s.author}</td>
                  <td>{s.owner}</td>
                  <td>{formatDate(s.createdAt)}</td>
                  <td>
                    <span className={`due due-${STATUSES[s.status].tone}`}>
                      {STATUSES[s.status].label}
                    </span>
                  </td>
                  <td className="right actions">
                    {s.status === 'pending' && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => setApproving(s)}>
                          <Check size={14} /> Одобрить
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setRejecting(s);
                            setReason('');
                            setError('');
                          }}
                        >
                          <X size={14} /> Отклонить
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {approving && (
        <ConfirmModal
          loading={busy}
          title="Опубликовать книгу?"
          text={`«${approving.title}» появится в каталоге.`}
          confirmLabel="Опубликовать"
          onClose={() => setApproving(null)}
          onConfirm={() =>
            run(() => submissionsApi.approve(approving.id), 'Книга опубликована', setApproving)
          }
        />
      )}
      {rejecting && (
        <Modal title="Отклонить книгу" onClose={() => setRejecting(null)}>
          <form onSubmit={onReject} noValidate>
            <Field label="Причина отказа" name="reason" error={error}>
              <textarea
                id="reason"
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                autoFocus
              />
            </Field>
            <div className="modal-actions">
              <Button type="button" onClick={() => setRejecting(null)}>
                Отмена
              </Button>
              <Button type="submit" variant="danger" loading={busy}>
                Отклонить
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
