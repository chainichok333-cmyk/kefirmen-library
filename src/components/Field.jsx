export default function Field({ label, error, icon: Icon, right, children, ...props }) {
  const id = props.id ?? props.name;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children ?? (
        <div className={`input-wrap ${error ? 'has-error' : ''}`}>
          {Icon && <Icon size={17} />}
          <input id={id} aria-invalid={Boolean(error)} {...props} />
          {right}
        </div>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
