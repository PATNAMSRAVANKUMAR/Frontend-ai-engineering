import { getPasswordStrength } from '../utils/settingsValidation'

function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  disabled = false,
  showPassword,
  onToggleVisibility,
  autoComplete = 'new-password',
  hint,
  placeholder,
  ref,
}) {
  const hintId = hint ? `${id}-hint` : undefined
  const strengthId = value.length > 0 ? `${id}-strength` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy =
    [hintId, strengthId, errorId].filter(Boolean).join(' ') || undefined

  const strength = getPasswordStrength(value)

  return (
    <div className="form-field">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>

      <div className="password-input-wrapper">
        <input
          ref={ref}
          id={id}
          name={name}
          type={showPassword ? 'text' : 'password'}
          className={`form-input password-input${error ? ' is-invalid' : ''}`}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />

        <button
          type="button"
          className="password-toggle-button"
          onClick={onToggleVisibility}
          disabled={disabled}
          aria-label="Password visibility"
          aria-pressed={showPassword}
          aria-controls={id}
        >
          {showPassword ? (
            <svg
              className="password-toggle-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg
              className="password-toggle-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
          <span>{showPassword ? 'Hide' : 'Show'}</span>
        </button>
      </div>

      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}

      {value.length > 0 && (
        <div id={strengthId} className="password-strength">
          <div className="strength-header">
            <span className="strength-label" aria-live="polite">
              Password strength:{' '}
              <strong className={`strength-text strength-${strength.level}`}>
                {strength.label}
              </strong>
            </span>
          </div>

          <div
            className="strength-meter"
            role="progressbar"
            aria-label="Password strength"
            aria-valuemin={0}
            aria-valuemax={strength.maxScore}
            aria-valuenow={strength.score}
            aria-valuetext={strength.label}
          >
            {[1, 2, 3, 4].map((segment) => (
              <span
                key={segment}
                className={`strength-segment${
                  segment <= strength.score
                    ? ` is-active strength-${strength.level}`
                    : ''
                }`}
              />
            ))}
          </div>

          <ul className="password-requirements">
            <li className={strength.checks.minLength ? 'is-met' : ''}>
              <span aria-hidden="true">
                {strength.checks.minLength ? '✓' : '○'}
              </span>
              <span className="sr-only">
                {strength.checks.minLength ? 'Met: ' : 'Not met: '}
              </span>
              At least 8 characters
            </li>
            <li className={strength.checks.hasLetter ? 'is-met' : ''}>
              <span aria-hidden="true">
                {strength.checks.hasLetter ? '✓' : '○'}
              </span>
              <span className="sr-only">
                {strength.checks.hasLetter ? 'Met: ' : 'Not met: '}
              </span>
              At least one letter
            </li>
            <li className={strength.checks.hasNumber ? 'is-met' : ''}>
              <span aria-hidden="true">
                {strength.checks.hasNumber ? '✓' : '○'}
              </span>
              <span className="sr-only">
                {strength.checks.hasNumber ? 'Met: ' : 'Not met: '}
              </span>
              At least one number
            </li>
          </ul>
        </div>
      )}

      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default PasswordField
