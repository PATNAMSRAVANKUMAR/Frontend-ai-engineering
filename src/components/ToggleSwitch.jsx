function ToggleSwitch({
  id,
  name,
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  const descriptionId = description ? `${id}-description` : undefined

  return (
    <div className="toggle-row">
      <div className="toggle-copy">
        <label className="toggle-label" htmlFor={id}>
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="toggle-description">
            {description}
          </p>
        )}
      </div>

      <div className="toggle-control">
        <input
          id={id}
          name={name}
          type="checkbox"
          role="switch"
          className="toggle-input"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          aria-checked={checked}
          aria-describedby={descriptionId}
        />
        <span className="toggle-track" aria-hidden="true">
          <span className="toggle-thumb" />
        </span>
      </div>
    </div>
  )
}

export default ToggleSwitch
