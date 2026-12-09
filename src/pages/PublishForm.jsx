import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Send } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { categoriesApi } from '../api/books';
import { submissionsApi } from '../api/submissions';
import Button from '../components/Button';
import Field from '../components/Field';
import FileDrop from '../components/FileDrop';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { fileType, hasErrors, required } from '../utils/validators';

const STEPS = ['Информация', 'Файлы', 'Проверка'];
const AGES = ['0+', '6+', '12+', '16+', '18+'];
const MAX_PDF = 50 * 1024 * 1024;
const MAX_COVER = 5 * 1024 * 1024;
const MAX_DESC = 1000;

export default function PublishForm() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState({
    title: '',
    author: user.fullName,
    categoryId: '',
    age: '0+',
    description: '',
    cover: null,
    pdf: null,
    rights: false,
  });

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }));
  const onChange = (e) =>
    set(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value);

  const validate = (index) => {
    if (index === 0) {
      return {
        title: required(values.title),
        author: required(values.author),
        categoryId: required(values.categoryId, 'Выберите категорию'),
        description: required(values.description, 'Добавьте аннотацию'),
      };
    }
    if (index === 1) {
      return {
        pdf:
          fileType(values.pdf, 'application/pdf', 'PDF', true) ||
          (values.pdf.size > MAX_PDF ? 'Файл больше 50 МБ' : ''),
        cover:
          fileType(values.cover, 'image/', 'изображение (JPG, PNG)', true) ||
          (values.cover.size > MAX_COVER ? 'Обложка больше 5 МБ' : ''),
      };
    }
    return { rights: values.rights ? '' : 'Подтвердите права на публикацию' };
  };

  const next = () => {
    const found = validate(step);
    setErrors(found);
    if (!hasErrors(found)) setStep(step + 1);
  };

  const submit = async () => {
    const found = validate(2);
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      const { title, author, categoryId, age, description, cover, pdf } = values;
      await submissionsApi.create({ title, author, categoryId, age, description, cover, pdf });
      toast.success('Книга отправлена на модерацию');
      navigate('/publish');
    } catch {
      setBusy(false);
    }
  };

  const categoryName = categories?.find((c) => String(c.id) === String(values.categoryId))?.name;

  return (
    <div className="publish-form">
      <Link className="back" to="/publish">
        <ArrowLeft size={16} /> Мои публикации
      </Link>
      <h1 className="page-title">Добавить книгу</h1>
      <ol className="stepper" aria-label="Шаги">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={i === step ? 'current' : i < step ? 'done' : ''}
            aria-current={i === step ? 'step' : undefined}
          >
            <span>{i < step ? <Check size={14} /> : i + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      <form className="card" onSubmit={(e) => e.preventDefault()} noValidate>
        {step === 0 && (
          <div className="form-grid">
            <Field
              label="Название книги"
              name="title"
              value={values.title}
              onChange={onChange}
              error={errors.title}
              placeholder="Например: Тропа к перевалу"
            />
            <Field
              label="Автор"
              name="author"
              value={values.author}
              onChange={onChange}
              error={errors.author}
            />
            <Field label="Категория" name="categoryId" error={errors.categoryId}>
              <select
                id="categoryId"
                name="categoryId"
                value={values.categoryId}
                onChange={onChange}
              >
                <option value="">Выберите категорию</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Возрастное ограничение" name="age">
              <select id="age" name="age" value={values.age} onChange={onChange}>
                {AGES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </Field>
            <div className="span-2">
              <Field label="Аннотация" name="description" error={errors.description}>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  maxLength={MAX_DESC}
                  value={values.description}
                  onChange={onChange}
                  placeholder="О чём ваша книга? Коротко, чтобы читателю захотелось открыть её."
                />
              </Field>
              <small className="counter">
                {values.description.length} / {MAX_DESC}
              </small>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="form-grid">
            <FileDrop
              id="pdf"
              label="Файл книги (PDF)"
              hint="Формат PDF, до 50 МБ"
              accept="application/pdf"
              file={values.pdf}
              onChange={(f) => set('pdf', f)}
              error={errors.pdf}
            />
            <FileDrop
              id="cover"
              label="Обложка"
              hint="JPG или PNG, до 5 МБ, лучше 600×900"
              accept="image/*"
              image
              file={values.cover}
              onChange={(f) => set('cover', f)}
              error={errors.cover}
            />
          </div>
        )}

        {step === 2 && (
          <div className="review">
            <dl className="dl">
              <dt>Название</dt>
              <dd>{values.title}</dd>
              <dt>Автор</dt>
              <dd>{values.author}</dd>
              <dt>Категория</dt>
              <dd>{categoryName}</dd>
              <dt>Возраст</dt>
              <dd>{values.age}</dd>
              <dt>Аннотация</dt>
              <dd>{values.description}</dd>
              <dt>Файл книги</dt>
              <dd>{values.pdf?.name}</dd>
              <dt>Обложка</dt>
              <dd>{values.cover?.name}</dd>
            </dl>
            <label className="check">
              <input type="checkbox" name="rights" checked={values.rights} onChange={onChange} />Я
              автор книги или имею право её публиковать и согласен с правилами библиотеки
            </label>
            {errors.rights && (
              <p className="field-error" role="alert">
                {errors.rights}
              </p>
            )}
            <p className="muted">
              После отправки книга попадёт на проверку библиотекарю. О решении придёт уведомление.
            </p>
          </div>
        )}

        <div className="modal-actions">
          {step > 0 && (
            <Button type="button" onClick={() => setStep(step - 1)} disabled={busy}>
              <ArrowLeft size={15} /> Назад
            </Button>
          )}
          {step < 2 ? (
            <Button type="button" variant="primary" onClick={next}>
              Далее <ArrowRight size={15} />
            </Button>
          ) : (
            <Button type="button" variant="primary" loading={busy} onClick={submit}>
              <Send size={15} /> Отправить на модерацию
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
