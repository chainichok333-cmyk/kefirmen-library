import { useState } from 'react';
import { BookPlus, Clock, CircleCheck, CircleX, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { submissionsApi } from '../api/submissions';
import BookCover from '../components/BookCover';
import EmptyState from '../components/EmptyState';
import { ConfirmModal } from '../components/Modal';
import { PageLoader } from '../components/Spinner';
import useFetch from '../hooks/useFetch';
import { useToast } from '../store/ToastContext';
import { formatDate } from '../utils/format';

export const STATUSES = {
  pending: { label: 'На модерации', icon: Clock, tone: 'yellow' },
  approved: { label: 'Опубликована', icon: CircleCheck, tone: 'green' },
  rejected: { label: 'Отклонена', icon: CircleX, tone: 'red' },
};

export default function Publish() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(() => submissionsApi.mine(), []);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const onDelete = async () => {
    setBusy(true);
    try {
      await submissionsApi.remove(deleting.id);
      toast.success('Публикация удалена');
      setDeleting(null);
      reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Мои публикации</h1>
          <p className="muted">
            Загрузите свою книгу — после проверки библиотекарем она появится в каталоге.
          </p>
        </div>
        <Link className="btn btn-primary" to="/publish/new">
          <BookPlus size={17} /> Добавить книгу
        </Link>
      </div>
      {loading ? (
        <PageLoader />
      ) : !data?.length ? (
        <EmptyState text="Вы пока не публиковали книги">
          <Link className="btn btn-primary" to="/publish/new">
            Опубликовать первую книгу
          </Link>
        </EmptyState>
      ) : (
        <div className="submissions">
          {data.map((s) => {
            const status = STATUSES[s.status];
            const Icon = status.icon;
            return (
              <article key={s.id} className="card submission">
                <BookCover book={{ id: s.id, title: s.title, author: s.author }} size="sm" />
                <div className="submission-info">
                  <h3>{s.title}</h3>
                  <p className="muted">
                    {s.author} · {s.category} · {s.age}
                  </p>
                  <p className="clamp">{s.description}</p>
                  <small>Отправлено: {formatDate(s.createdAt)}</small>
                  {s.status === 'rejected' && <p className="fine">Причина: {s.rejectReason}</p>}
                </div>
                <div className="submission-side">
                  <span className={`due due-${status.tone}`}>
                    <Icon size={13} /> {status.label}
                  </span>
                  {s.status !== 'approved' && (
                    <button
                      className="icon-btn danger"
                      aria-label="Удалить"
                      onClick={() => setDeleting(s)}
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {deleting && (
        <ConfirmModal
          danger
          loading={busy}
          title="Удалить публикацию?"
          text={`«${deleting.title}» будет удалена.`}
          confirmLabel="Удалить"
          onClose={() => setDeleting(null)}
          onConfirm={onDelete}
        />
      )}
    </>
  );
}
