import { books, categories, loans, users, notifications, submissions, daysAgo } from './data';

const FINE_PER_DAY = 5;
const db = { books, categories, loans, users, notifications, submissions };
let nextId = 100;

const httpError = (status, message, config) => {
  const error = new Error(message);
  error.config = config;
  error.response = { status, data: { message } };
  return error;
};
const pageOf = (list, { page: p = 1, size = 9 }) => {
  const s = Number(size);
  const start = (Number(p) - 1) * s;
  return {
    items: list.slice(start, start + s),
    total: list.length,
    pages: Math.ceil(list.length / s),
  };
};

const fineOf = (loan) => {
  if (loan.returnedAt) return loan.fine ?? 0;
  const overdue = Math.ceil((Date.now() - new Date(loan.dueAt)) / 86400000);
  return overdue > 0 ? overdue * FINE_PER_DAY : 0;
};
const activeCount = (bookId) => db.loans.filter((l) => l.bookId === bookId && !l.returnedAt).length;
const withBook = (b) => ({
  ...b,
  available: b.copies - activeCount(b.id),
  category: db.categories.find((c) => c.id === b.categoryId)?.name,
});
const withLoan = (l) => ({
  ...l,
  fine: fineOf(l),
  book: { id: l.bookId, title: db.books.find((b) => b.id === l.bookId)?.title },
  student: { id: l.studentId, fullName: db.users.find((u) => u.id === l.studentId)?.fullName },
});
const publicUser = ({ password, ...rest }) => rest; // eslint-disable-line no-unused-vars
const notify = (userId, type, title, text, link) =>
  db.notifications.unshift({
    id: nextId++,
    userId,
    type,
    title,
    text,
    link,
    createdAt: daysAgo(0),
    read: false,
  });
const withSubmission = (s) => ({
  ...s,
  category: db.categories.find((c) => c.id === s.categoryId)?.name,
  owner: db.users.find((u) => u.id === s.ownerId)?.fullName,
});

const parseBody = (data) => {
  if (!data) return {};
  if (typeof data === 'string') return JSON.parse(data);
  if (data instanceof FormData) return Object.fromEntries(data.entries());
  return data;
};

const routes = [
  [
    'post',
    /^\/auth\/login$/,
    ({ body, fail }) => {
      const user = db.users.find((u) => u.email === body.email && u.password === body.password);
      if (!user) throw fail(401, 'Неверный логин или пароль');
      if (user.blocked) throw fail(403, 'Ваш аккаунт заблокирован, обратитесь в библиотеку');
      return { token: `mock.${user.id}`, user: publicUser(user) };
    },
  ],
  [
    'patch',
    /^\/me\/avatar$/,
    ({ body, user }) => {
      user.avatar = body.avatar || null;
      return publicUser(user);
    },
  ],
  [
    'get',
    /^\/notifications$/,
    ({ user }) => {
      const items = db.notifications.filter((n) => n.userId === user.id);
      return { items, unread: items.filter((n) => !n.read).length };
    },
  ],
  [
    'post',
    /^\/notifications\/read-all$/,
    ({ user }) => {
      db.notifications.filter((n) => n.userId === user.id).forEach((n) => (n.read = true));
      return {};
    },
  ],
  [
    'post',
    /^\/notifications\/(\d+)\/read$/,
    ({ m }) => {
      db.notifications.find((n) => n.id === Number(m[1])).read = true;
      return {};
    },
  ],
  [
    'delete',
    /^\/notifications\/(\d+)$/,
    ({ m }) => {
      db.notifications.splice(
        db.notifications.findIndex((n) => n.id === Number(m[1])),
        1,
      );
      return {};
    },
  ],
  [
    'get',
    /^\/me\/submissions$/,
    ({ user }) => db.submissions.filter((s) => s.ownerId === user.id).map(withSubmission),
  ],
  [
    'post',
    /^\/me\/submissions$/,
    ({ body, user }) => {
      const created = {
        id: nextId++,
        ownerId: user.id,
        status: 'pending',
        rejectReason: '',
        createdAt: daysAgo(0),
        title: body.title,
        author: body.author,
        categoryId: Number(body.categoryId),
        age: body.age,
        description: body.description,
      };
      db.submissions.unshift(created);
      db.users
        .filter((u) => u.role === 'ADMIN')
        .forEach((a) =>
          notify(
            a.id,
            'system',
            'Книга ждёт модерации',
            `«${created.title}» — ${user.fullName}`,
            '/admin/submissions',
          ),
        );
      return withSubmission(created);
    },
  ],
  [
    'delete',
    /^\/me\/submissions\/(\d+)$/,
    ({ m, user, fail }) => {
      const i = db.submissions.findIndex((s) => s.id === Number(m[1]) && s.ownerId === user.id);
      if (i < 0 || db.submissions[i].status === 'approved')
        throw fail(400, 'Эту публикацию удалить нельзя');
      db.submissions.splice(i, 1);
      return {};
    },
  ],
  ['get', /^\/admin\/submissions$/, () => db.submissions.map(withSubmission)],
  [
    'post',
    /^\/admin\/submissions\/(\d+)\/approve$/,
    ({ m }) => {
      const sub = db.submissions.find((s) => s.id === Number(m[1]));
      const created = {
        id: nextId++,
        ownerId: sub.ownerId,
        title: sub.title,
        author: sub.author,
        categoryId: sub.categoryId,
        description: sub.description,
        rating: 0,
        pages: 120,
        copies: 1,
        qrCode: `KF-${nextId + 1000}`,
        createdAt: daysAgo(0),
        pdfUrl: books[0].pdfUrl,
        chapters: [],
      };
      db.books.push(created);
      sub.status = 'approved';
      notify(
        sub.ownerId,
        'new',
        'Книга опубликована',
        `«${sub.title}» прошла модерацию и появилась в каталоге.`,
        `/books/${created.id}`,
      );
      return {};
    },
  ],
  [
    'post',
    /^\/admin\/submissions\/(\d+)\/reject$/,
    ({ m, body }) => {
      const sub = db.submissions.find((s) => s.id === Number(m[1]));
      sub.status = 'rejected';
      sub.rejectReason = body.reason;
      notify(
        sub.ownerId,
        'overdue',
        'Книга отклонена',
        `«${sub.title}»: ${body.reason}`,
        '/publish',
      );
      return {};
    },
  ],
  ['get', /^\/categories$/, () => db.categories],
  [
    'get',
    /^\/books$/,
    ({ params }) => {
      const q = (params.search ?? '').toLowerCase();
      let list = db.books
        .map(withBook)
        .filter(
          (b) =>
            (!q || `${b.title} ${b.author}`.toLowerCase().includes(q)) &&
            (!params.category || b.categoryId === Number(params.category)) &&
            (!params.available || b.available > 0),
        );
      if (params.sort === 'date')
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      else if (params.sort === 'popular') list.sort((a, b) => b.rating - a.rating);
      else list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
      return pageOf(list, params);
    },
  ],
  [
    'get',
    /^\/books\/qr\/([\w-]+)$/,
    ({ m, fail }) => {
      const found = db.books.find((b) => b.qrCode === m[1]);
      if (!found) throw fail(404, 'Книга по этому QR-коду не найдена');
      return withBook(found);
    },
  ],
  [
    'get',
    /^\/books\/(\d+)$/,
    ({ m, fail }) => {
      const found = db.books.find((b) => b.id === Number(m[1]));
      if (!found) throw fail(404, 'Книга не найдена');
      return withBook(found);
    },
  ],
  [
    'get',
    /^\/me\/loans$/,
    ({ user }) => {
      const mine = db.loans.filter((l) => l.studentId === user.id).map(withLoan);
      return {
        active: mine.filter((l) => !l.returnedAt),
        history: mine.filter((l) => l.returnedAt),
        totalFine: mine.filter((l) => !l.finePaid).reduce((sum, l) => sum + l.fine, 0),
      };
    },
  ],
  [
    'post',
    /^\/me\/password$/,
    ({ body, user, fail }) => {
      if (body.currentPassword !== user.password) throw fail(400, 'Текущий пароль указан неверно');
      user.password = body.newPassword;
      return { message: 'ok' };
    },
  ],
  [
    'get',
    /^\/admin\/stats$/,
    () => {
      const debtors = db.loans.filter((l) => fineOf(l) > 0 && !l.finePaid);
      return {
        totalBooks: db.books.reduce((s, b) => s + b.copies, 0),
        activeLoans: db.loans.filter((l) => !l.returnedAt).length,
        debtors: new Set(debtors.map((l) => l.studentId)).size,
        unpaidFines: debtors.reduce((s, l) => s + fineOf(l), 0),
        loansByDay: Array.from({ length: 7 }, (_, i) => {
          const d = new Date(daysAgo(6 - i));
          return {
            label: d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
            count: db.loans.filter((l) => new Date(l.issuedAt).toDateString() === d.toDateString())
              .length,
          };
        }),
      };
    },
  ],
  [
    'post',
    /^\/admin\/books$/,
    ({ body }) => {
      const created = {
        id: nextId++,
        rating: 0,
        pages: 100,
        createdAt: daysAgo(0),
        pdfUrl: books[0].pdfUrl,
        chapters: [],
        ...body,
        categoryId: Number(body.categoryId),
        copies: Number(body.copies),
      };
      created.qrCode = `KF-${created.id + 1000}`;
      db.books.push(created);
      return created;
    },
  ],
  [
    'put',
    /^\/admin\/books\/(\d+)$/,
    ({ m, body }) => {
      const found = db.books.find((b) => b.id === Number(m[1]));
      Object.assign(found, body, {
        categoryId: Number(body.categoryId),
        copies: Number(body.copies),
      });
      return found;
    },
  ],
  [
    'delete',
    /^\/admin\/books\/(\d+)$/,
    ({ m }) => {
      db.books.splice(
        db.books.findIndex((b) => b.id === Number(m[1])),
        1,
      );
      return {};
    },
  ],
  [
    'post',
    /^\/admin\/categories$/,
    ({ body }) => {
      const created = { id: nextId++, name: body.name };
      db.categories.push(created);
      return created;
    },
  ],
  [
    'put',
    /^\/admin\/categories\/(\d+)$/,
    ({ m, body }) => {
      Object.assign(
        db.categories.find((c) => c.id === Number(m[1])),
        { name: body.name },
      );
      return {};
    },
  ],
  [
    'delete',
    /^\/admin\/categories\/(\d+)$/,
    ({ m, fail }) => {
      const id = Number(m[1]);
      if (db.books.some((b) => b.categoryId === id))
        throw fail(400, 'В категории есть книги, удаление невозможно');
      db.categories.splice(
        db.categories.findIndex((c) => c.id === id),
        1,
      );
      return {};
    },
  ],
  [
    'get',
    /^\/admin\/students$/,
    ({ params }) => {
      const q = (params.search ?? '').toLowerCase();
      return db.users
        .filter((u) => u.role === 'STUDENT' && `${u.fullName} ${u.email}`.toLowerCase().includes(q))
        .map(publicUser);
    },
  ],
  [
    'get',
    /^\/admin\/students\/(\d+)$/,
    ({ m }) => {
      const id = Number(m[1]);
      const all = db.loans.filter((l) => l.studentId === id).map(withLoan);
      return {
        ...publicUser(db.users.find((u) => u.id === id)),
        active: all.filter((l) => !l.returnedAt),
        history: all.filter((l) => l.returnedAt),
      };
    },
  ],
  [
    'post',
    /^\/admin\/students$/,
    ({ body, fail }) => {
      if (db.users.some((u) => u.email === body.email))
        throw fail(400, 'Студент с таким email уже существует');
      const created = {
        id: nextId++,
        role: 'STUDENT',
        blocked: false,
        createdAt: daysAgo(0),
        notifications: 0,
        ...body,
      };
      db.users.push(created);
      return publicUser(created);
    },
  ],
  [
    'patch',
    /^\/admin\/students\/(\d+)\/block$/,
    ({ m, body }) => {
      db.users.find((u) => u.id === Number(m[1])).blocked = body.blocked;
      return {};
    },
  ],
  ['get', /^\/admin\/loans$/, () => db.loans.filter((l) => !l.returnedAt).map(withLoan)],
  [
    'post',
    /^\/admin\/loans$/,
    ({ body, fail }) => {
      const bookId = Number(body.bookId);
      const target = db.books.find((b) => b.id === bookId);
      if (target.copies - activeCount(bookId) < 1) throw fail(400, 'Книга уже выдана');
      if (db.users.find((u) => u.id === Number(body.studentId)).blocked)
        throw fail(400, 'Студент заблокирован');
      const loan = {
        id: nextId++,
        bookId,
        studentId: Number(body.studentId),
        issuedAt: daysAgo(0),
        dueAt: daysAgo(-Number(body.days)),
        returnedAt: null,
        finePaid: false,
      };
      db.loans.push(loan);
      return withLoan(loan);
    },
  ],
  [
    'post',
    /^\/admin\/loans\/(\d+)\/return$/,
    ({ m }) => {
      const loan = db.loans.find((l) => l.id === Number(m[1]));
      loan.fine = fineOf(loan);
      loan.returnedAt = daysAgo(0);
      loan.finePaid = loan.fine === 0;
      return withLoan(loan);
    },
  ],
  [
    'get',
    /^\/admin\/debtors$/,
    () => db.loans.filter((l) => fineOf(l) > 0 && !l.finePaid).map(withLoan),
  ],
  [
    'post',
    /^\/admin\/loans\/(\d+)\/pay-fine$/,
    ({ m }) => {
      db.loans.find((l) => l.id === Number(m[1])).finePaid = true;
      return {};
    },
  ],
];

export async function mockAdapter(config) {
  await new Promise((r) => setTimeout(r, 350));
  const method = config.method.toLowerCase();
  const url = config.url.split('?')[0];
  const fail = (status, message) => httpError(status, message, config);
  const token = (config.headers.Authorization ?? '').replace('Bearer ', '');
  const user = db.users.find((u) => `mock.${u.id}` === token);

  for (const [routeMethod, pattern, handler] of routes) {
    const m = url.match(pattern);
    if (routeMethod !== method || !m) continue;
    if (/^\/(me|admin|notifications)/.test(url) && !user) throw fail(401, 'Сессия истекла');
    if (url.startsWith('/admin') && user.role !== 'ADMIN') throw fail(403, 'Нет доступа');
    const data = handler({
      m,
      params: config.params ?? {},
      body: parseBody(config.data),
      user,
      fail,
    });
    return { data, status: 200, statusText: 'OK', headers: {}, config };
  }
  throw fail(404, 'Эндпоинт не найден');
}
