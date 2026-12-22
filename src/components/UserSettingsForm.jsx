import { useId, useMemo, useRef, useState } from 'react'
import FormField from './FormField'
import ToggleSwitch from './ToggleSwitch'
import './UserSettingsForm.css'

const DEFAULT_INITIAL_VALUES = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  notifications: {
    email: true,
    productUpdates: true,
    securityAlerts: true,
  },
}

const NOTIFICATION_OPTIONS = [
  {
    key: 'email',
    label: 'Email notifications',
    description: 'Receive account updates, mentions, and activity summaries.',
  },
  {
    key: 'productUpdates',
    label: 'Product updates',
    description: 'Get occasional notes about new features and improvements.',
  },
  {
    key: 'securityAlerts',
    label: 'Security alerts',
    description: 'Be notified about new sign-ins and password changes.',
  },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '' }
  }

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1
  else if (/\d/.test(password) && password.length >= 10) score += 1

  const clampedScore = Math.min(4, Math.max(1, score))
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  return { score: clampedScore, label: labels[clampedScore] }
}

function validateField(field, values) {
  if (field === 'name') {
    const trimmed = values.name.trim()
    if (!trimmed) return 'Please enter your full name.'
    if (trimmed.length < 2) return 'Name must be at least 2 characters.'
    return ''
  }

  if (field === 'email') {
    const trimmed = values.email.trim()
    if (!trimmed) return 'Please enter your email address.'
    if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter a valid email address.'
    return ''
  }

  if (field === 'password') {
    if (!values.password) return ''
    if (values.password.length < 8) {
      return 'Password must be at least 8 characters long.'
    }
    if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
      return 'Password must include at least one letter and one number.'
    }
    return ''
  }

  return ''
}

function validateAll(values) {
  const nextErrors = {}
  for (const field of ['name', 'email', 'password']) {
    const message = validateField(field, values)
    if (message) nextErrors[field] = message
  }
  return nextErrors
}

function normalizeValues(values = DEFAULT_INITIAL_VALUES) {
  return {
    name: values.name ?? '',
    email: values.email ?? '',
    password: '',
    notifications: {
      email: values.notifications?.email ?? true,
      productUpdates: values.notifications?.productUpdates ?? false,
      securityAlerts: values.notifications?.securityAlerts ?? true,
    },
  }
}

export default function UserSettingsForm({
  initialValues = DEFAULT_INITIAL_VALUES,
  onSave,
}) {
  const baseId = useId()
  const [savedValues, setSavedValues] = useState(() => normalizeValues(initialValues))
  const [formValues, setFormValues] = useState(() => normalizeValues(initialValues))
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [status, setStatus] = useState(null)

  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const fieldRefs = {
    name: nameRef,
    email: emailRef,
    password: passwordRef,
  }

  const isDirty = useMemo(() => {
    return (
      formValues.name !== savedValues.name ||
      formValues.email !== savedValues.email ||
      formValues.password.length > 0 ||
      NOTIFICATION_OPTIONS.some(
        ({ key }) => formValues.notifications[key] !== savedValues.notifications[key],
      )
    )
  }, [formValues, savedValues])

  const passwordStrength = useMemo(
    () => getPasswordStrength(formValues.password),
    [formValues.password],
  )

  const initials = useMemo(() => getInitials(formValues.name), [formValues.name])

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    const nextValues = { ...formValues, [name]: value }
    setFormValues(nextValues)
    if (status) setStatus(null)

    if (touched[name] || errors[name]) {
      const errorMessage = validateField(name, nextValues)
      setErrors((prev) => {
        if (!errorMessage) {
          if (!prev[name]) return prev
          const updated = { ...prev }
          delete updated[name]
          return updated
        }
        return { ...prev, [name]: errorMessage }
      })
    }
  }

  const handleFieldBlur = (event) => {
    const { name } = event.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const errorMessage = validateField(name, formValues)
    setErrors((prev) => {
      if (!errorMessage) {
        if (!prev[name]) return prev
        const updated = { ...prev }
        delete updated[name]
        return updated
      }
      return { ...prev, [name]: errorMessage }
    })
  }

  const handleNotificationToggle = (key) => (event) => {
    const { checked } = event.target
    setFormValues((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: checked,
      },
    }))
    if (status) setStatus(null)
  }

  const handleReset = () => {
    setFormValues(savedValues)
    setErrors({})
    setTouched({})
    setShowPassword(false)
    setStatus(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = validateAll(formValues)
    setTouched({ name: true, email: true, password: true })
    setErrors(nextErrors)

    const firstInvalidField = ['name', 'email', 'password'].find((field) => nextErrors[field])
    if (firstInvalidField) {
      setStatus({
        type: 'error',
        message: 'Please fix the highlighted fields before saving.',
      })
      fieldRefs[firstInvalidField].current?.focus()
      return
    }

    const passwordChanged = formValues.password.length > 0
    const payload = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      notifications: { ...formValues.notifications },
      ...(passwordChanged ? { password: formValues.password } : {}),
    }

    setIsSaving(true)
    setStatus(null)

    try {
      if (onSave) {
        await onSave(payload)
      } else {
        await new Promise((resolve) => setTimeout(resolve, 450))
      }

      const nextSaved = {
        name: payload.name,
        email: payload.email,
        password: '',
        notifications: { ...payload.notifications },
      }

      setSavedValues(nextSaved)
      setFormValues(nextSaved)
      setTouched({})
      setErrors({})
      setShowPassword(false)
      setStatus({
        type: 'success',
        message: passwordChanged
          ? 'Settings saved and password updated.'
          : 'Your settings have been saved.',
      })
    } catch (error) {
      setStatus({
        type: 'error',
        message:
          error instanceof Error && error.message
            ? error.message
            : 'Could not save your settings. Please try again.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const passwordToggleButton = (
    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      aria-pressed={showPassword}
      disabled={isSaving}
    >
      {showPassword ? (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3 3l14 14M8.5 8.5a2.1 2.1 0 003 3M6.2 6.5C4.5 7.6 3.2 9.1 2.5 10c1.4 2.2 4.1 4.5 7.5 4.5 1.1 0 2.1-.2 3-.6M9.9 5.5c3.4 0 6.1 2.3 7.6 4.5-.5.8-1.2 1.7-2.1 2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M2.5 10c1.5-2.5 4.2-4.5 7.5-4.5s6 2 7.5 4.5c-1.5 2.5-4.2 4.5-7.5 4.5S4 12.5 2.5 10z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="2.25" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )}
    </button>
  )

  return (
    <section className="settings-card" aria-labelledby={`${baseId}-heading`}>
      <header className="settings-card__header">
        <div className="settings-card__identity">
          <div className="settings-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <h1 id={`${baseId}-heading`} className="settings-card__title">
              Account settings
            </h1>
            <p className="settings-card__subtitle">
              Manage your profile details, password, and notification preferences.
            </p>
          </div>
        </div>

        <span
          className={`settings-status-pill${isDirty ? ' is-dirty' : ''}`}
          aria-live="polite"
        >
          <span className="settings-status-pill__dot" aria-hidden="true" />
          {isDirty ? 'Unsaved changes' : 'All changes saved'}
        </span>
      </header>

      <form className="settings-form" onSubmit={handleSubmit} noValidate>
        {status && (
          <div
            className={`settings-banner is-${status.type}`}
            role={status.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
          >
            {status.type === 'success' ? (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M6.75 10.25l2.2 2.2 4.55-4.7"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M10 6.25v4.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="13.75" r="1" fill="currentColor" />
              </svg>
            )}
            <span>{status.message}</span>
          </div>
        )}

        <fieldset className="settings-section" disabled={isSaving}>
          <legend className="settings-section__legend">Profile</legend>
          <p className="settings-section__description">
            This information identifies your account across the workspace.
          </p>

          <div className="settings-grid">
            <FormField
              ref={nameRef}
              id={`${baseId}-name`}
              name="name"
              label="Full name"
              value={formValues.name}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              placeholder="Jane Doe"
              autoComplete="name"
              maxLength={80}
              error={errors.name}
              disabled={isSaving}
            />

            <FormField
              ref={emailRef}
              id={`${baseId}-email`}
              name="email"
              type="email"
              label="Email address"
              value={formValues.email}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
              disabled={isSaving}
            />
          </div>
        </fieldset>

        <hr className="settings-divider" />

        <fieldset className="settings-section" disabled={isSaving}>
          <legend className="settings-section__legend">Password</legend>
          <p className="settings-section__description">
            Choose a strong password with at least 8 characters, including a letter and a
            number.
          </p>

          <FormField
            ref={passwordRef}
            id={`${baseId}-password`}
            name="password"
            type={showPassword ? 'text' : 'password'}
            label="New password"
            value={formValues.password}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            placeholder="Enter a new password"
            autoComplete="new-password"
            optional
            hint="Leave blank to keep your current password."
            error={errors.password}
            disabled={isSaving}
            adornment={passwordToggleButton}
          >
            {formValues.password && (
              <div
                className="password-strength"
                aria-label={`Password strength: ${passwordStrength.label}`}
              >
                <div className="password-strength__bars" aria-hidden="true">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`password-strength__bar${
                        level <= passwordStrength.score
                          ? ` is-active strength-${passwordStrength.score}`
                          : ''
                      }`}
                    />
                  ))}
                </div>
                <span className={`password-strength__label strength-${passwordStrength.score}`}>
                  {passwordStrength.label}
                </span>
              </div>
            )}
          </FormField>
        </fieldset>

        <hr className="settings-divider" />

        <fieldset className="settings-section" disabled={isSaving}>
          <legend className="settings-section__legend">Notifications</legend>
          <p className="settings-section__description">
            Choose which emails and alerts you want to receive.
          </p>

          <div className="toggle-list">
            {NOTIFICATION_OPTIONS.map(({ key, label, description }) => (
              <ToggleSwitch
                key={key}
                id={`${baseId}-notif-${key}`}
                name={`notifications.${key}`}
                label={label}
                description={description}
                checked={formValues.notifications[key]}
                onChange={handleNotificationToggle(key)}
                disabled={isSaving}
              />
            ))}
          </div>
        </fieldset>

        <footer className="settings-footer">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleReset}
            disabled={!isDirty || isSaving}
          >
            Reset
          </button>

          <button
            type="submit"
            className="btn btn--primary"
            disabled={!isDirty || isSaving}
          >
            {isSaving ? (
              <>
                <span className="btn__spinner" aria-hidden="true" />
                Saving…
              </>
            ) : (
              'Save changes'
            )}
          </button>
        </footer>
      </form>
    </section>
  )
}
