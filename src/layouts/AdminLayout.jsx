import { BarChart3, BookOpen, ClipboardCheck, Repeat, Tags, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Header from '../components/Header';
import SidePanel from '../components/SidePanel';
import { useAuth } from '../store/AuthContext';

const LINKS = [
  ['/admin', 'Дашборд', BarChart3, true],
  ['/admin/books', 'Книги', BookOpen, false],
  ['/admin/submissions', 'Модерация', ClipboardCheck, false],
  ['/admin/categories', 'Категории', Tags, false],
  ['/admin/students', 'Студенты', Users, false],
  ['/admin/loans', 'Выдача и возврат', Repeat, false],
];

export default function AdminLayout() {
  const { user } = useAuth();
  return (
    <>
      <Header />
      <main className="page layout-side">
        <SidePanel
          title="Меню администратора"
          header={
            <div className="side-user">
              <Avatar user={user} size="lg" />
              <div>
                <strong>{user.fullName}</strong>
                <small>Администратор</small>
              </div>
            </div>
          }
        >
          <nav>
            {LINKS.map(([to, label, Icon, end]) => (
              <NavLink key={to} to={to} end={end} className="side-item">
                <Icon size={17} /> {label}
              </NavLink>
            ))}
          </nav>
        </SidePanel>
        <div className="side-content">
          <Outlet />
        </div>
      </main>
    </>
  );
}
