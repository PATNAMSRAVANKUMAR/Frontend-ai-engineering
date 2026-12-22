import { forwardRef } from 'react'

const FormField = forwardRef(function FormField(
  {
    id,
    name,
    label,
    type = 'text',
    value,
    onChange,
    onBlur,
    placeholder,
    autoComplete,
    error,
    hint,
    optional = false,
    disabled = false,
    maxLength,
    adornment = null,
    children = null,
  },
  ref,
) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <div className="form-field__label-row">
        <label htmlFor={id} className="form-field__label">
          {label}
        </label>
        {optional && <span className="form-field__optional">Optional</span>}
      </div>

      <div className="form-field__control">
        <input
          ref={ref}
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          maxLength={maxLength}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`form-field__input${adornment ? ' has-adornment' : ''}`}
        />
        {adornment && <div className="form-field__adornment">{adornment}</div>}
      </div>

      {hint && !error && (
        <p id={hintId} className="form-field__hint">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="form-field__error" role="alert">
          <svg
            className="form-field__error-icon"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M8 4.75v3.75"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="8" cy="11.25" r="0.85" fill="currentColor" />
          </svg>
          <span>{error}</span>
        </p>
      )}

      {children}
    </div>
  )
})

export default FormField
