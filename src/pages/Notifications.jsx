import { useState } from 'react';
import {
  AlarmClock,
  BellRing,
  BookPlus,
  CheckCheck,
  Info,
  OctagonAlert,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { notificationsApi } from '../api/notifications';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Spinner';
import { useNotifications } from '../store/NotificationsContext';
import { useToast } from '../store/ToastContext';
import { formatDateTime } from '../utils/format';

const TYPES = {
  due: { icon: AlarmClock, tone: 'yellow' },
  overdue: { icon: OctagonAlert, tone: 'red' },
  new: { icon: BookPlus, tone: 'green' },
  system: { icon: Info, tone: 'blue' },
};

export default function Notifications() {
  const { items, unread, loading, refresh } = useNotifications();
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);

  const shown = filter === 'unread' ? items.filter((n) => !n.read) : items;

  const open = async (n) => {
    if (!n.read) {
      await notificationsApi.markRead(n.id);
      refresh();
    }
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    setBusy(true);
    try {
      await notificationsApi.markAllRead();
      await refresh();
      toast.success('Все уведомления прочитаны');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    await notificationsApi.remove(id);
    refresh();
  };

  if (loading) return <PageLoader />;

  return (
    <div className="notifications">
      <div className="page-head">
        <h1 className="page-title">
          <BellRing size={24} /> Уведомления
        </h1>
        <Button onClick={markAll} loading={busy} disabled={!unread}>
          <CheckCheck size={16} /> Прочитать все
        </Button>
      </div>
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={filter === 'all'}
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          Все ({items.length})
        </button>
        <button
          role="tab"
          aria-selected={filter === 'unread'}
          className={filter === 'unread' ? 'active' : ''}
          onClick={() => setFilter('unread')}
        >
          Непрочитанные ({unread})
        </button>
      </div>
      {shown.length === 0 ? (
        <EmptyState text={filter === 'unread' ? 'Новых уведомлений нет' : 'Уведомлений пока нет'} />
      ) : (
        <ul className="notif-list">
          {shown.map((n) => {
            const { icon: Icon, tone } = TYPES[n.type] ?? TYPES.system;
            return (
              <li key={n.id} className={n.read ? 'notif' : 'notif unread'}>
                <button className="notif-main" onClick={() => open(n)}>
                  <span className={`notif-icon tone-${tone}`}>
                    <Icon size={18} />
                  </span>
                  <span className="notif-text">
                    <strong>{n.title}</strong>
                    <span>{n.text}</span>
                    <small>{formatDateTime(n.createdAt)}</small>
                  </span>
                  {!n.read && <i className="dot" aria-label="Не прочитано" />}
                </button>
                <button
                  className="icon-btn danger"
                  aria-label="Удалить уведомление"
                  onClick={() => remove(n.id)}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
