import { useState } from 'react';
import { ArrowRight, BookOpen, Bookmark, Eye, EyeOff, Heart, Lock, Mail, Star } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Field from '../components/Field';
import Logo from '../components/Logo';
import { homeFor, useAuth } from '../store/AuthContext';
import { email as validateEmail, hasErrors, minLength } from '../utils/validators';

const PERKS = [
  [BookOpen, 'Читайте книги онлайн'],
  [Bookmark, 'Сохраняйте прогресс чтения'],
  [Heart, 'Следите за сроками возврата'],
  [Star, 'Находите книги по QR-коду'],
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = { email: validateEmail(values.email), password: minLength(values.password, 6) };
    setErrors(found);
    if (hasErrors(found)) return;
    setLoading(true);
    try {
      const loggedIn = await login(values.email, values.password);
      navigate(location.state?.from?.pathname ?? homeFor(loggedIn), { replace: true });
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <section className="login-hero">
        <Logo large />
        <h1>Добро пожаловать в KEFIRMEN!</h1>
        <p>
          Войдите в свой аккаунт и получите доступ к тысячам книг, которые вдохновляют, обучают и
          меняют мир.
        </p>
        <ul>
          {PERKS.map(([Icon, text]) => (
            <li key={text}>
              <span className="round">
                <Icon size={16} />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <footer>Читай · Развивайся · Мечтай</footer>
      </section>
      <section className="login-card-wrap">
        <form className="card login-card" onSubmit={onSubmit} noValidate>
          <div className="login-mobile-logo">
            <Logo />
          </div>
          <span className="chip">Вход</span>
          <h2>Войдите в аккаунт</h2>
          <p className="muted">Аккаунт выдаёт администратор библиотеки</p>
          <Field
            label="Email"
            name="email"
            type="email"
            icon={Mail}
            placeholder="Введите ваш email"
            value={values.email}
            onChange={onChange}
            error={errors.email}
            autoComplete="username"
          />
          <Field
            label="Пароль"
            name="password"
            type={show ? 'text' : 'password'}
            icon={Lock}
            placeholder="Введите пароль"
            value={values.password}
            onChange={onChange}
            error={errors.password}
            autoComplete="current-password"
            right={
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShow(!show)}
                aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            }
          />
          <Button type="submit" variant="primary" className="btn-block" loading={loading}>
            Войти <ArrowRight size={16} />
          </Button>
          <p className="login-foot muted">Нет аккаунта? Обратитесь в библиотеку.</p>
        </form>
      </section>
    </div>
  );
}
