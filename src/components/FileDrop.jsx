import { useEffect, useState } from 'react';
import { FileText, ImagePlus, Upload, X } from 'lucide-react';

const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} МБ`;

/** Drag-and-drop / click file picker with image preview. */
export default function FileDrop({
  id,
  label,
  hint,
  accept,
  file,
  onChange,
  error,
  image = false,
}) {
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!image || !file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, image]);

  const pick = (list) => list?.[0] && onChange(list[0]);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <label
        htmlFor={id}
        className={`dropzone ${over ? 'over' : ''} ${error ? 'has-error' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          pick(e.dataTransfer.files);
        }}
      >
        {file ? (
          <span className="drop-file">
            {preview ? <img src={preview} alt="Предпросмотр обложки" /> : <FileText size={28} />}
            <span>
              <strong>{file.name}</strong>
              <small>{formatSize(file.size)}</small>
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Убрать файл"
              onClick={(e) => {
                e.preventDefault();
                onChange(null);
              }}
            >
              <X size={16} />
            </button>
          </span>
        ) : (
          <span className="drop-empty">
            {image ? <ImagePlus size={30} /> : <Upload size={30} />}
            <strong>Перетащите файл сюда или нажмите, чтобы выбрать</strong>
            <small>{hint}</small>
          </span>
        )}
        <input
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => pick(e.target.files)}
        />
      </label>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
