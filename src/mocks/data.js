const day = 86400000;
export const daysAgo = (n) => new Date(Date.now() - n * day).toISOString();

export const categories = [
  { id: 1, name: 'Фантастика' },
  { id: 2, name: 'Классика' },
  { id: 3, name: 'Научная литература' },
  { id: 4, name: 'IT и программирование' },
  { id: 5, name: 'История' },
  { id: 6, name: 'Психология' },
  { id: 7, name: 'Детская литература' },
  { id: 8, name: 'Другое' },
];

const book = (id, title, author, categoryId, pages, rating, copies, ago) => ({
  id,
  title,
  author,
  categoryId,
  pages,
  rating,
  copies,
  qrCode: `KF-${1000 + id}`,
  createdAt: daysAgo(ago),
  description: `«${title}» — ${author}. Одна из самых популярных книг нашей библиотеки: читайте онлайн или возьмите бумажный экземпляр.`,
  pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  chapters: Array.from({ length: 8 }, (_, i) => ({
    title: `Глава ${i + 1}`,
    page: 1 + Math.floor((i * pages) / 8),
  })),
});

export const books = [
  book(1, '1984', 'Дж. Оруэлл', 1, 328, 4.6, 3, 30),
  book(2, 'Гарри Поттер и философский камень', 'Дж. Роулинг', 1, 320, 4.9, 2, 25),
  book(3, 'Мастер и Маргарита', 'М. Булгаков', 2, 416, 4.8, 2, 40),
  book(4, 'Дюна', 'Фрэнк Герберт', 1, 688, 4.7, 1, 12),
  book(5, 'Sapiens: Краткая история человечества', 'Ю. Н. Харари', 3, 448, 4.8, 2, 8),
  book(6, 'Психология', 'С. В. Колесникова', 6, 320, 4.5, 4, 50),
  book(7, 'Война и мир', 'Л. Н. Толстой', 2, 1225, 4.9, 2, 60),
  book(8, 'Чистый код', 'Р. Мартин', 4, 352, 4.6, 3, 5),
  book(9, 'Пять языков любви', 'Г. Чепмен', 6, 224, 4.7, 2, 3),
];

const EXTRA = `Преступление и наказание|Ф. Достоевский|2|608
Идиот|Ф. Достоевский|2|640
Братья Карамазовы|Ф. Достоевский|2|824
Анна Каренина|Л. Н. Толстой|2|864
Евгений Онегин|А. С. Пушкин|2|240
Герой нашего времени|М. Лермонтов|2|224
Мёртвые души|Н. Гоголь|2|352
Отцы и дети|И. Тургенев|2|288
Тихий Дон|М. Шолохов|2|1328
Собачье сердце|М. Булгаков|2|160
451° по Фаренгейту|Р. Брэдбери|1|256
Основание|А. Азимов|1|320
Я, робот|А. Азимов|1|288
Нейромант|У. Гибсон|1|336
Хоббит|Дж. Р. Р. Толкин|1|368
Властелин колец|Дж. Р. Р. Толкин|1|1216
Игра престолов|Дж. Мартин|1|832
Солярис|С. Лем|1|256
Краткая история времени|С. Хокинг|3|256
Космос|К. Саган|3|432
Эгоистичный ген|Р. Докинз|3|512
Чистая архитектура|Р. Мартин|4|352
Рефакторинг|М. Фаулер|4|448
Грокаем алгоритмы|А. Бхаргава|4|288
JavaScript. Подробное руководство|Д. Флэнаган|4|1080
Совершенный код|С. Макконнелл|4|896
Ружья, микробы и сталь|Д. Даймонд|5|608
История России|В. Ключевский|5|720
SPQR. История Древнего Рима|М. Бирд|5|608
Мыслить медленно... решать быстро|Д. Канеман|6|656
Психология влияния|Р. Чалдини|6|336
Человек в поисках смысла|В. Франкл|6|224
Atomic Habits|Дж. Клир|6|320
Маленький принц|А. де Сент-Экзюпери|7|96
Алиса в Стране чудес|Л. Кэрролл|7|176
Приключения Тома Сойера|М. Твен|7|288
Карлсон, который живёт на крыше|А. Линдгрен|7|192
Три товарища|Э. Ремарк|2|480
Гордость и предубеждение|Дж. Остин|2|432
Великий Гэтсби|Ф. Фицджеральд|2|224
Над пропастью во ржи|Дж. Сэлинджер|2|272
Убить пересмешника|Х. Ли|2|376
Старик и море|Э. Хемингуэй|2|128
Алхимик|П. Коэльо|8|208
Богатый папа, бедный папа|Р. Кийосаки|8|336
Думай и богатей|Н. Хилл|8|320
Искусство войны|Сунь-цзы|8|160`
  .split('\n')
  .map((line, i) => {
    const [title, author, category, pages] = line.split('|');
    return book(
      10 + i,
      title,
      author,
      Number(category),
      Number(pages),
      +(4.2 + ((i * 7) % 8) / 10).toFixed(1),
      1 + (i % 3),
      70 + i,
    );
  });
books.push(...EXTRA);

export const notifications = [
  {
    id: 1,
    userId: 2,
    type: 'due',
    title: 'Срок возврата близко',
    text: 'Книгу «1984» нужно вернуть через 4 дня.',
    createdAt: daysAgo(0),
    read: false,
    link: '/profile?tab=books',
  },
  {
    id: 2,
    userId: 2,
    type: 'overdue',
    title: 'Просрочена выдача',
    text: 'Книга «Дюна» просрочена. Начислен штраф — оплатите его в библиотеке.',
    createdAt: daysAgo(1),
    read: false,
    link: '/profile?tab=books',
  },
  {
    id: 3,
    userId: 2,
    type: 'new',
    title: 'Новое поступление',
    text: 'В каталог добавлена книга «Пять языков любви».',
    createdAt: daysAgo(3),
    read: false,
    link: '/books/9',
  },
  {
    id: 4,
    userId: 2,
    type: 'system',
    title: 'Добро пожаловать в KEFIRMEN!',
    text: 'Читайте онлайн, следите за сроками и публикуйте свои книги.',
    createdAt: daysAgo(30),
    read: true,
    link: '/publish',
  },
  {
    id: 5,
    userId: 1,
    type: 'overdue',
    title: 'Есть должники',
    text: 'Несколько студентов просрочили возврат книг.',
    createdAt: daysAgo(0),
    read: false,
    link: '/admin/loans',
  },
  {
    id: 6,
    userId: 1,
    type: 'system',
    title: 'Книга ждёт модерации',
    text: 'Читатель отправил новую книгу на проверку.',
    createdAt: daysAgo(1),
    read: false,
    link: '/admin/submissions',
  },
];

export const submissions = [
  {
    id: 1,
    ownerId: 4,
    title: 'Тропа к перевалу',
    author: 'Айгерим Сыдыкова',
    categoryId: 8,
    age: '12+',
    description: 'Короткие рассказы о горах Кыргызстана и людях, которые в них живут.',
    status: 'pending',
    rejectReason: '',
    createdAt: daysAgo(1),
  },
  {
    id: 2,
    ownerId: 2,
    title: 'Мои заметки о React',
    author: 'Kefirmen Am',
    categoryId: 4,
    age: '0+',
    description: 'Конспект по основам React для начинающих.',
    status: 'rejected',
    rejectReason: 'Низкое качество PDF-файла, загрузите книгу заново.',
    createdAt: daysAgo(6),
  },
];

export const users = [
  {
    id: 1,
    fullName: 'Администратор',
    email: 'admin@kefirmen.kg',
    password: 'admin123',
    role: 'ADMIN',
    group: '—',
    blocked: false,
    createdAt: daysAgo(400),
    avatar: null,
  },
  {
    id: 2,
    fullName: 'Kefirmen Am',
    email: 'student@kefirmen.kg',
    password: 'student123',
    role: 'STUDENT',
    group: 'ИС-21',
    blocked: false,
    createdAt: daysAgo(200),
    avatar: null,
  },
  {
    id: 3,
    fullName: 'Айбек Токтогулов',
    email: 'blocked@kefirmen.kg',
    password: 'blocked123',
    role: 'STUDENT',
    group: 'ИС-22',
    blocked: true,
    createdAt: daysAgo(150),
    avatar: null,
  },
  {
    id: 4,
    fullName: 'Айгерим Сыдыкова',
    email: 'aigerim@kefirmen.kg',
    password: 'student123',
    role: 'STUDENT',
    group: 'ПО-20',
    blocked: false,
    createdAt: daysAgo(90),
    avatar: null,
  },
];

export const loans = [
  {
    id: 1,
    bookId: 1,
    studentId: 2,
    issuedAt: daysAgo(10),
    dueAt: daysAgo(-4),
    returnedAt: null,
    finePaid: false,
  },
  {
    id: 2,
    bookId: 8,
    studentId: 2,
    issuedAt: daysAgo(12),
    dueAt: daysAgo(-2),
    returnedAt: null,
    finePaid: false,
  },
  {
    id: 3,
    bookId: 4,
    studentId: 2,
    issuedAt: daysAgo(25),
    dueAt: daysAgo(5),
    returnedAt: null,
    finePaid: false,
  },
  {
    id: 4,
    bookId: 3,
    studentId: 2,
    issuedAt: daysAgo(60),
    dueAt: daysAgo(30),
    returnedAt: daysAgo(31),
    finePaid: true,
  },
  {
    id: 5,
    bookId: 5,
    studentId: 4,
    issuedAt: daysAgo(20),
    dueAt: daysAgo(6),
    returnedAt: null,
    finePaid: false,
  },
  {
    id: 6,
    bookId: 2,
    studentId: 4,
    issuedAt: daysAgo(5),
    dueAt: daysAgo(-9),
    returnedAt: null,
    finePaid: false,
  },
];
