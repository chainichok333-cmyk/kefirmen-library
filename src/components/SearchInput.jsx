import { Search, X } from 'lucide-react';

export default function SearchInput({
  value,
  onChange,
  placeholder,
  label = 'Поиск',
  className = '',
}) {
  return (
    <div className={`input-wrap search ${className}`}>
      <Search size={17} />
      <input
        type="text"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
      />
      {value && (
        <button
          type="button"
          className="clear-btn"
          aria-label="Очистить поиск"
          onClick={() => onChange('')}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
