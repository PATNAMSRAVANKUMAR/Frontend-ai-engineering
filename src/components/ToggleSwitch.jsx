export default function ToggleSwitch({
  id,
  name,
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  const descriptionId = description ? `${id}-desc` : undefined

  return (
    <div className={`toggle-row${disabled ? ' is-disabled' : ''}`}>
      <div className="toggle-row__content">
        <label htmlFor={id} className="toggle-row__label">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="toggle-row__description">
            {description}
          </p>
        )}
      </div>

      <label htmlFor={id} className="toggle-switch">
        <input
          id={id}
          name={name}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          aria-checked={checked}
          aria-describedby={descriptionId}
          className="toggle-switch__input"
        />
        <span className="toggle-switch__track" aria-hidden="true">
          <span className="toggle-switch__thumb" />
        </span>
      </label>
    </div>
  )
}
