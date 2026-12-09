import { Link } from 'react-router-dom';

const COLUMNS = [
  {
    title: 'О проекте',
    links: [
      ['Что такое KEFIRMEN', '/info/about'],
      ['Правила пользования', '/info/rules'],
      ['Помощь', '/info/help'],
      ['Правовая информация', '/info/legal'],
      ['Политика конфиденциальности', '/info/privacy'],
      ['Документация', '/info/docs'],
    ],
  },
  {
    title: 'Читателям',
    links: [
      ['Каталог книг', '/books'],
      ['Мои книги', '/profile?tab=books'],
      ['Уведомления', '/notifications'],
      ['Опубликовать свою книгу', '/publish'],
      ['Правообладателям', '/info/copyright'],
      ['Как взять книгу', '/info/rules'],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="footer" id="contacts">
      <div className="footer-inner">
        {COLUMNS.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <ul>
              {section.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2>Контакты библиотеки</h2>
          <ul>
            <li>
              <span>г. Бишкек, ул. Книжная, 12</span>
            </li>
            <li>
              <span>Пн–Сб: 09:00–19:00</span>
            </li>
            <li>
              <a href="tel:+996312000000">+996 (312) 00-00-00</a>
            </li>
            <li>
              <a href="mailto:library@kefirmen.kg">library@kefirmen.kg</a>
            </li>
          </ul>
        </section>
      </div>
      <p className="footer-bottom">
        Читай · Развивайся · Мечтай <span>© 2026 KEFIRMEN</span>
      </p>
    </footer>
  );
}
