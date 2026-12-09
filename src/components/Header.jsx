import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Moon, Search, Sun, UserRound, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useNotifications } from '../store/NotificationsContext';
import { useTheme } from '../store/ThemeContext';
import Avatar from './Avatar';
import Logo from './Logo';

export default function Header() {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const onLogout = () => {
    logout();
    navigate('/');
  };

  const links = [
    ['/', 'Главная', true],
    ['/books', 'Каталог', false],
    ...(user ? [['/publish', 'Опубликовать книгу', false]] : []),
  ];

  return (
    <header className="header">
      <div className="header-left">
        <button
          className="icon-btn burger"
          aria-label="Меню"
          aria-expanded={navOpen}
          onClick={() => setNavOpen(!navOpen)}
        >
          {navOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Logo />
      </div>
      <nav className={navOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Основное меню">
        {links.map(([to, label, end]) => (
          <NavLink key={to} to={to} end={end}>
            {label}
          </NavLink>
        ))}
        <a href="/#contacts">О библиотеке</a>
      </nav>
      <div className="header-actions">
        <button className={`theme-toggle ${theme}`} onClick={toggle} aria-label="Переключить тему">
          <Sun size={14} />
          <span className="knob">
            <Moon size={14} />
          </span>
        </button>
        <button
          className="icon-btn hide-xs"
          aria-label="Поиск по каталогу"
          onClick={() => navigate('/books')}
        >
          <Search size={20} />
        </button>
        {user ? (
          <>
            <Link
              className="icon-btn bell"
              to="/notifications"
              aria-label={`Уведомления${unread ? `: ${unread} новых` : ''}`}
            >
              <Bell size={20} />
              {unread > 0 && <b>{unread}</b>}
            </Link>
            <div className="user-menu" ref={menuRef}>
              <button
                className="avatar-btn"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-expanded={menuOpen}
                aria-label="Меню пользователя"
              >
                <Avatar user={user} />
                <ChevronDown size={14} className="hide-xs" />
              </button>
              {menuOpen && (
                <div className="dropdown">
                  <Link to="/profile" className="dropdown-user">
                    <Avatar user={user} />
                    <span>
                      <strong>{user.fullName}</strong>
                      <small>{user.role === 'ADMIN' ? 'Администратор' : 'Студент'}</small>
                    </span>
                  </Link>
                  <Link to="/profile">
                    <UserRound size={15} /> Профиль
                  </Link>
                  {user.role === 'ADMIN' ? (
                    <Link to="/admin">Панель управления</Link>
                  ) : (
                    <Link to="/profile?tab=books">Мои книги</Link>
                  )}
                  <Link to="/publish">Мои публикации</Link>
                  <Link to="/notifications">Уведомления {unread > 0 && <em>{unread}</em>}</Link>
                  <button onClick={onLogout}>
                    <LogOut size={15} /> Выйти
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link className="btn btn-primary btn-sm" to="/login">
            Войти
          </Link>
        )}
      </div>
    </header>
  );
}
