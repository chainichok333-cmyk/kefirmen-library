import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Pencil, Plus, Printer, QrCode, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/admin';
import { booksApi, categoriesApi } from '../../api/books';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import Modal, { ConfirmModal } from '../../components/Modal';
import SearchInput from '../../components/SearchInput';
import Pagination from '../../components/Pagination';
import { PageLoader } from '../../components/Spinner';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../store/ToastContext';
import { exportCsv } from '../../utils/format';
import { fileType, hasErrors, positiveInt, required } from '../../utils/validators';

const EMPTY = {
  title: '',
  author: '',
  categoryId: '',
  description: '',
  copies: 1,
  cover: null,
  pdf: null,
};

function BookForm({ book, categories, onClose, onSaved }) {
  const toast = useToast();
  const [values, setValues] = useState(book.id ? { ...EMPTY, ...book } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const onChange = (e) =>
    setValues({
      ...values,
      [e.target.name]: e.target.type === 'file' ? e.target.files[0] : e.target.value,
    });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {
      title: required(values.title),
      author: required(values.author),
      categoryId: required(values.categoryId, 'Выберите категорию'),
      copies: positiveInt(values.copies),
      cover: fileType(values.cover instanceof File ? values.cover : null, 'image/', 'изображение'),
      pdf: fileType(
        values.pdf instanceof File ? values.pdf : null,
        'application/pdf',
        'PDF',
        !book.id,
      ),
    };
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      const { title, author, categoryId, description, copies, cover, pdf } = values;
      await adminApi.saveBook(book.id, {
        title,
        author,
        categoryId,
        description,
        copies,
        cover: cover instanceof File ? cover : null,
        pdf: pdf instanceof File ? pdf : null,
      });
      toast.success(book.id ? 'Книга обновлена' : 'Книга успешно добавлена');
      onSaved();
    } catch {
      setBusy(false);
    }
  };

  return (
    <Modal title={book.id ? 'Редактирование книги' : 'Новая книга'} onClose={onClose} wide>
      <form onSubmit={onSubmit} noValidate className="form-grid">
        <Field
          label="Название"
          name="title"
          value={values.title}
          onChange={onChange}
          error={errors.title}
        />
        <Field
          label="Автор"
          name="author"
          value={values.author}
          onChange={onChange}
          error={errors.author}
        />
        <Field label="Категория" name="categoryId" error={errors.categoryId}>
          <select id="categoryId" name="categoryId" value={values.categoryId} onChange={onChange}>
            <option value="">Выберите категорию</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Количество копий"
          name="copies"
          type="number"
          min="1"
          value={values.copies}
          onChange={onChange}
          error={errors.copies}
        />
        <Field label="Описание" name="description" error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={values.description}
            onChange={onChange}
          />
        </Field>
        <Field
          label="Обложка (изображение)"
          name="cover"
          type="file"
          accept="image/*"
          onChange={onChange}
          error={errors.cover}
        />
        <Field
          label="Файл книги (PDF)"
          name="pdf"
          type="file"
          accept="application/pdf"
          onChange={onChange}
          error={errors.pdf}
        />
        <div className="modal-actions span-2">
          <Button type="button" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" variant="primary" loading={busy}>
            Сохранить
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function QrModal({ book, onClose }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/books/qr/${book.qrCode}`, {
      width: 320,
      margin: 2,
    }).then(setSrc);
  }, [book]);

  const print = () => {
    const win = window.open('', '_blank');
    win.document.write(
      `<img src="${src}" style="width:320px" onload="window.print()"><p>${book.title}</p>`,
    );
    win.document.close();
  };

  return (
    <Modal title={`QR-код: ${book.title}`} onClose={onClose}>
      <div className="qr">
        {src && <img src={src} alt={`QR-код книги ${book.title}`} />}
        <small className="muted">{book.qrCode}</small>
      </div>
      <div className="modal-actions">
        <a className="btn btn-soft" href={src} download={`${book.qrCode}.png`}>
          <Download size={15} /> Скачать
        </a>
        <Button variant="primary" onClick={print}>
          <Printer size={15} /> Печать
        </Button>
      </div>
    </Modal>
  );
}

export default function AdminBooks() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('title');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [qr, setQr] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const debounced = useDebounce(search, 400);

  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const { data, loading, reload } = useFetch(
    () => booksApi.list({ search: debounced, category, sort, page, size: 8 }),
    [debounced, category, sort, page],
  );

  const onDelete = async () => {
    setBusy(true);
    try {
      await adminApi.deleteBook(deleting.id);
      toast.success('Книга удалена');
      setDeleting(null);
      reload();
    } finally {
      setBusy(false);
    }
  };

  const onExport = () =>
    exportCsv('books.csv', [
      ['Название', 'Автор', 'Категория', 'Копии', 'Свободно'],
      ...data.items.map((b) => [b.title, b.author, b.category, b.copies, b.available]),
    ]);

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Книги</h1>
        <div className="row-gap">
          <Button onClick={onExport} disabled={!data?.items.length}>
            <Download size={15} /> CSV
          </Button>
          <Button variant="primary" onClick={() => setForm({})}>
            <Plus size={16} /> Добавить книгу
          </Button>
        </div>
      </div>
      <div className="toolbar">
        <SearchInput
          className="grow"
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Поиск по названию или автору..."
        />
        <div className="input-wrap">
          <select
            aria-label="Категория"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Все категории</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="input-wrap">
          <select aria-label="Сортировка" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="title">По названию</option>
            <option value="date">По дате добавления</option>
          </select>
        </div>
      </div>
      {loading ? (
        <PageLoader />
      ) : !data?.items.length ? (
        <EmptyState text="По вашему запросу ничего не найдено" />
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Название</th>
                <th>Автор</th>
                <th>Категория</th>
                <th>Копии</th>
                <th className="right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b.id}>
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>
                    <span className="chip">{b.category}</span>
                  </td>
                  <td>
                    {b.available} / {b.copies}
                  </td>
                  <td className="right actions">
                    <button className="icon-btn" aria-label="QR-код" onClick={() => setQr(b)}>
                      <QrCode size={16} />
                    </button>
                    <button
                      className="icon-btn"
                      aria-label="Редактировать"
                      onClick={() => setForm(b)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="icon-btn danger"
                      aria-label="Удалить"
                      onClick={() => setDeleting(b)}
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
      <Pagination page={page} pages={data?.pages ?? 1} onChange={setPage} />
      {form && categories && (
        <BookForm
          book={form}
          categories={categories}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            reload();
          }}
        />
      )}
      {qr && <QrModal book={qr} onClose={() => setQr(null)} />}
      {deleting && (
        <ConfirmModal
          danger
          loading={busy}
          title="Удалить книгу?"
          text={`Книга «${deleting.title}» будет удалена без возможности восстановления.`}
          confirmLabel="Удалить"
          onClose={() => setDeleting(null)}
          onConfirm={onDelete}
        />
      )}
    </>
  );
}
