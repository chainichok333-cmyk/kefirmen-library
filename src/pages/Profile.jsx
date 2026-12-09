import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Camera,
  Clock,
  History,
  KeyRound,
  Languages,
  Moon,
  Sun,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import { authApi } from '../api/auth';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import SidePanel from '../components/SidePanel';
import BookCover from '../components/BookCover';
import EmptyState from '../components/EmptyState';
import Field from '../components/Field';
import LoanBadge from '../components/LoanBadge';
import { PageLoader } from '../components/Spinner';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import { useToast } from '../store/ToastContext';
import { dueTone, formatDate, formatMoney } from '../utils/format';
import { fileToAvatar } from '../utils/image';
import { hasErrors, minLength, required } from '../utils/validators';

const TABS = [
  ['profile', 'Профиль', User],
  ['books', 'Мои книги', BookOpen],
  ['history', 'История', History],
  ['password', 'Смена пароля', KeyRound],
];

function PasswordForm() {
  const toast = useToast();
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {
      currentPassword: required(values.currentPassword),
      newPassword: minLength(values.newPassword, 6),
      confirm:
        values.confirm === values.newPassword ? required(values.confirm) : 'Пароли не совпадают',
    };
    setErrors(found);
    if (hasErrors(found)) return;
    setLoading(true);
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Пароль успешно изменён');
      setValues({ currentPassword: '', newPassword: '', confirm: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={onSubmit} noValidate>
      <h3>Смена пароля</h3>
      <Field
        label="Текущий пароль"
        name="currentPassword"
        type="password"
        value={values.currentPassword}
        onChange={onChange}
        error={errors.currentPassword}
      />
      <Field
        label="Новый пароль"
        name="newPassword"
        type="password"
        value={values.newPassword}
        onChange={onChange}
        error={errors.newPassword}
      />
      <Field
        label="Повторите новый пароль"
        name="confirm"
        type="password"
        value={values.confirm}
        onChange={onChange}
        error={errors.confirm}
      />
      <Button type="submit" variant="primary" loading={loading}>
        Сохранить пароль
      </Button>
    </form>
  );
}

function ActiveLoans({ loans }) {
  if (!loans.length) return <EmptyState text="У вас пока нет книг" />;
  return (
    <div className="books-grid">
      {loans.map((l) => (
        <article key={l.id} className={`book-card loan-card tone-${dueTone(l.dueAt)}`}>
          <BookCover book={{ id: l.book.id, title: l.book.title, author: '' }} size="sm" />
          <div className="book-info">
            <h3>{l.book.title}</h3>
            <p className="muted">Выдано: {formatDate(l.issuedAt)}</p>
            <p className="muted">Вернуть до: {formatDate(l.dueAt)}</p>
            <LoanBadge dueAt={l.dueAt} />
            {l.fine > 0 && <p className="fine">Штраф: {formatMoney(l.fine)}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const { theme, toggle } = useTheme();
  const [params, setParams] = useSearchParams();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const isStudent = user.role === 'STUDENT';
  const tabs = TABS.filter(([key]) => isStudent || ['profile', 'password'].includes(key));
  const requested = params.get('tab');
  const tab = tabs.some(([key]) => key === requested) ? requested : 'profile';
  const { data, loading } = useFetch(
    () => (isStudent ? authApi.myLoans() : Promise.resolve(null)),
    [],
  );

  const saveAvatar = async (avatar) => {
    setUploading(true);
    try {
      const updated = await authApi.updateAvatar(avatar);
      updateUser({ avatar: updated.avatar });
      toast.success(avatar ? 'Фото профиля обновлено' : 'Фото профиля удалено');
    } finally {
      setUploading(false);
    }
  };

  const onPickAvatar = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/'))
      return toast.error('Выберите изображение (JPG, PNG, WebP)');
    if (file.size > MAX_AVATAR_SIZE) return toast.error('Фото должно быть не больше 5 МБ');
    try {
      await saveAvatar(await fileToAvatar(file));
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageLoader />;
  const active = data?.active ?? [];
  const history = data?.history ?? [];
  const roleLabel = isStudent ? 'Студент' : 'Администратор';

  return (
    <div className="layout-side">
      <SidePanel
        title="Меню профиля"
        header={
          <div className="side-user">
            <Avatar user={user} size="lg" />
            <div>
              <strong>{user.fullName}</strong>
              <small>{roleLabel}</small>
            </div>
          </div>
        }
      >
        <nav>
          {tabs.map(([key, label, Icon]) => (
            <button
              key={key}
              className={tab === key ? 'side-item active' : 'side-item'}
              onClick={() => setParams({ tab: key })}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>
      </SidePanel>

      <div className="side-content">
        <section className="card profile-banner">
          <div className="avatar-edit">
            <Avatar user={user} size="xl" />
            <button
              className="camera-btn"
              onClick={() => fileRef.current.click()}
              disabled={uploading}
              aria-label="Сменить фото профиля"
            >
              <Camera size={16} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickAvatar} />
          </div>
          <div className="profile-name">
            <h1>
              {user.fullName} <span className="chip">{roleLabel}</span>
            </h1>
            <p className="muted">{user.email}</p>
            {isStudent && <p className="muted">Группа: {user.group}</p>}
            <div className="row-gap wrap">
              <Button size="sm" onClick={() => fileRef.current.click()} loading={uploading}>
                <Camera size={14} /> {user.avatar ? 'Изменить фото' : 'Добавить фото'}
              </Button>
              {user.avatar && (
                <Button size="sm" onClick={() => saveAvatar(null)} disabled={uploading}>
                  <Trash2 size={14} /> Удалить
                </Button>
              )}
            </div>
          </div>
          {isStudent && (
            <div className="stats">
              <div>
                <BookOpen size={18} />
                <b>{active.length}</b>
                <small>На руках</small>
              </div>
              <div>
                <Clock size={18} />
                <b>{active.filter((l) => dueTone(l.dueAt) === 'red').length}</b>
                <small>Просрочено</small>
              </div>
              <div>
                <Wallet size={18} />
                <b>{formatMoney(data?.totalFine)}</b>
                <small>Штрафы</small>
              </div>
            </div>
          )}
        </section>

        {tab === 'profile' && (
          <>
            <div className="two-col">
              <section className="card">
                <h3>Личная информация</h3>
                <dl className="dl">
                  <dt>Имя</dt>
                  <dd>{user.fullName}</dd>
                  <dt>Email</dt>
                  <dd>{user.email}</dd>
                  {isStudent && (
                    <>
                      <dt>Группа</dt>
                      <dd>{user.group}</dd>
                    </>
                  )}
                  <dt>Дата регистрации</dt>
                  <dd>{formatDate(user.createdAt)}</dd>
                  <dt>Роль</dt>
                  <dd>
                    <span className="chip">{roleLabel}</span>
                  </dd>
                </dl>
              </section>
              <section className="card">
                <h3>Настройки</h3>
                <button className="setting" onClick={toggle}>
                  {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
                  <span>
                    Тема<small>{theme === 'light' ? 'Светлая тема' : 'Тёмная тема'}</small>
                  </span>
                </button>
                <div className="setting">
                  <Languages size={18} />
                  <span>
                    Язык<small>Русский</small>
                  </span>
                </div>
              </section>
            </div>
            {isStudent && (
              <>
                <h2 className="section-title">Мои книги</h2>
                <ActiveLoans loans={active} />
              </>
            )}
          </>
        )}
        {tab === 'books' && <ActiveLoans loans={active} />}
        {tab === 'history' &&
          (history.length ? (
            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Книга</th>
                    <th>Выдана</th>
                    <th>Возвращена</th>
                    <th>Штраф</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((l) => (
                    <tr key={l.id}>
                      <td>{l.book.title}</td>
                      <td>{formatDate(l.issuedAt)}</td>
                      <td>{formatDate(l.returnedAt)}</td>
                      <td>
                        {l.fine ? `${formatMoney(l.fine)} ${l.finePaid ? '(оплачен)' : ''}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState text="История пока пуста" />
          ))}
        {tab === 'password' && <PasswordForm />}
      </div>
    </div>
  );
}
