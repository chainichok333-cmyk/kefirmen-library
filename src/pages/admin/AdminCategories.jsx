import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/admin';
import { categoriesApi } from '../../api/books';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import Modal, { ConfirmModal } from '../../components/Modal';
import { PageLoader } from '../../components/Spinner';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../store/ToastContext';
import { required } from '../../utils/validators';

export default function AdminCategories() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(() => categoriesApi.list(), []);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const open = (category) => {
    setEditing(category);
    setName(category.name ?? '');
    setError('');
  };

  const run = async (action, message, close) => {
    setBusy(true);
    try {
      await action();
      toast.success(message);
      close(null);
      reload();
    } catch {
      /* the error toast is shown by the API client */
    } finally {
      setBusy(false);
    }
  };

  const onSave = (e) => {
    e.preventDefault();
    const found = required(name);
    setError(found);
    if (!found)
      run(() => adminApi.saveCategory(editing.id, name.trim()), 'Категория сохранена', setEditing);
  };

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Категории</h1>
        <Button variant="primary" onClick={() => open({})}>
          <Plus size={16} /> Добавить
        </Button>
      </div>
      {loading ? (
        <PageLoader />
      ) : !data?.length ? (
        <EmptyState text="Категорий пока нет" />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Название</th>
                <th className="right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="right actions">
                    <button className="icon-btn" aria-label="Редактировать" onClick={() => open(c)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      className="icon-btn danger"
                      aria-label="Удалить"
                      onClick={() => setDeleting(c)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <Modal
          title={editing.id ? 'Редактирование категории' : 'Новая категория'}
          onClose={() => setEditing(null)}
        >
          <form onSubmit={onSave} noValidate>
            <Field
              label="Название"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={error}
              autoFocus
            />
            <div className="modal-actions">
              <Button type="button" onClick={() => setEditing(null)}>
                Отмена
              </Button>
              <Button type="submit" variant="primary" loading={busy}>
                Сохранить
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmModal
          danger
          loading={busy}
          title="Удалить категорию?"
          text={`Категория «${deleting.name}» будет удалена.`}
          confirmLabel="Удалить"
          onClose={() => setDeleting(null)}
          onConfirm={() =>
            run(() => adminApi.deleteCategory(deleting.id), 'Категория удалена', setDeleting)
          }
        />
      )}
    </>
  );
}
