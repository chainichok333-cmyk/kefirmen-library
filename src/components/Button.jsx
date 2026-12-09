import Spinner from './Spinner';

export default function Button({
  variant = 'soft',
  size,
  loading = false,
  children,
  className = '',
  ...props
}) {
  return (
    <button
      className={`btn btn-${variant} ${size ? 'btn-' + size : ''} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner small />}
      {children}
    </button>
  );
}
