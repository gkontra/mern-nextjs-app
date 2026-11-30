type TextFieldProps = {
  id: string;
  name: string;
  label: string;
  defaultValue: string;
  error?: string;
  hint?: string;
  required?: boolean;
  rows?: number;
  monospace?: boolean;
  spellCheck?: boolean;
};

export default function TextField({
  id,
  name,
  label,
  defaultValue,
  error,
  hint,
  required,
  rows,
  monospace,
  spellCheck,
}: TextFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  const fieldProps = {
    id,
    name,
    defaultValue,
    required,
    spellCheck,
    className: ['form-control', monospace && 'font-monospace', error && 'is-invalid'].filter(Boolean).join(' '),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

  return (
    <div className="mb-3">
      <label htmlFor={id} className={required ? 'form-label required' : 'form-label'}>
        {label}
      </label>
      {rows ? <textarea rows={rows} {...fieldProps} /> : <input type="text" {...fieldProps} />}
      {hint && (
        <small id={hintId} className="form-hint">
          {hint}
        </small>
      )}
      {error && (
        <div id={errorId} className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  );
}
