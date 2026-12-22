import { useEffect, useRef, useState } from 'react'
import FormField from './FormField'
import PasswordField from './PasswordField'
import ToggleSwitch from './ToggleSwitch'
import {
  loadSettings,
  sanitizeSettings,
  saveSettings,
} from '../utils/settingsStorage'
import {
  hasUnsavedChanges,
  validateSettings,
} from '../utils/settingsValidation'
import './UserSettingsForm.css'

const NOTIFICATION_OPTIONS = [
  {
    key: 'emailNotifications',
    id: 'email-notifications',
    label: 'Email notifications',
    description: 'Receive account activity summaries and important reminders.',
  },
  {
    key: 'productUpdates',
    id: 'product-updates',
    label: 'Product updates',
    description: 'Hear about new features, improvements, and release notes.',
  },
  {
    key: 'securityAlerts',
    id: 'security-alerts',
    label: 'Security alerts',
    description: 'Get notified immediately about sign-ins and security changes.',
  },
]

function cloneSettings(settings) {
  return {
    fullName: settings.fullName,
    email: settings.email,
    notifications: { ...settings.notifications },
  }
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

async function defaultSaveHandler(settings, delayMs) {
  if (delayMs > 0) {
    await wait(delayMs)
  }
  return saveSettings(settings)
}

function UserSettingsForm({ onSave, saveDelayMs = 300 }) {
  const [savedSettings, setSavedSettings] = useState(() => loadSettings())
  const [formValues, setFormValues] = useState(() =>
    cloneSettings(savedSettings),
  )
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [status, setStatus] = useState(null)

  const fullNameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const isDirty = hasUnsavedChanges(formValues, savedSettings, password)

  function clearFieldError(fieldName) {
    setErrors((prev) => {
      if (!prev[fieldName]) return prev
      const next = { ...prev }
      delete next[fieldName]
      return next
    })
  }

  function handleProfileChange(event) {
    const { name, value } = event.target
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }))
    clearFieldError(name)
    setStatus(null)
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    clearFieldError('password')
    setStatus(null)
  }

  function handleNotificationChange(key) {
    return (event) => {
      const { checked } = event.target
      setFormValues((prev) => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [key]: checked,
        },
      }))
      setStatus(null)
    }
  }

  function focusFirstInvalidField(validationErrors) {
    const fieldOrder = [
      { key: 'fullName', ref: fullNameRef },
      { key: 'email', ref: emailRef },
      { key: 'password', ref: passwordRef },
    ]

    const firstInvalid = fieldOrder.find(({ key }) => validationErrors[key])
    if (firstInvalid?.ref.current) {
      firstInvalid.ref.current.focus()
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSaving || !isDirty) {
      return
    }

    const validationErrors = validateSettings({
      fullName: formValues.fullName,
      email: formValues.email,
      password,
    })

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatus(null)
      focusFirstInvalidField(validationErrors)
      return
    }

    // Never include the password in the object passed to persistence.
    const settingsToPersist = sanitizeSettings({
      fullName: formValues.fullName.trim(),
      email: formValues.email.trim(),
      notifications: { ...formValues.notifications },
    })

    setIsSaving(true)
    setErrors({})
    setStatus(null)

    try {
      const saved = onSave
        ? await onSave(settingsToPersist)
        : await defaultSaveHandler(settingsToPersist, saveDelayMs)

      if (!isMountedRef.current) return

      const nextSaved = sanitizeSettings(saved ?? settingsToPersist)
      setSavedSettings(nextSaved)
      setFormValues(cloneSettings(nextSaved))
      setPassword('')
      setShowPassword(false)
      setStatus({
        type: 'success',
        message: 'Your settings have been saved.',
      })
    } catch (error) {
      if (!isMountedRef.current) return

      setStatus({
        type: 'error',
        message:
          error instanceof Error && error.message
            ? `Could not save settings: ${error.message}`
            : 'Could not save settings. Please try again.',
      })
    } finally {
      if (isMountedRef.current) {
        setIsSaving(false)
      }
    }
  }

  function handleReset() {
    if (isSaving) {
      return
    }

    setFormValues(cloneSettings(savedSettings))
    setPassword('')
    setShowPassword(false)
    setErrors({})
    setStatus(null)
  }

  return (
    <form className="settings-form" onSubmit={handleSubmit} noValidate>
      {status && (
        <div
          className={`status-banner status-${status.type}`}
          role={status.type === 'error' ? 'alert' : 'status'}
          aria-live={status.type === 'error' ? 'assertive' : 'polite'}
        >
          {status.message}
        </div>
      )}

      <fieldset className="settings-section" disabled={isSaving}>
        <legend className="section-legend">Profile</legend>
        <p className="section-description">
          Update your personal details used across your account.
        </p>

        <div className="fields-grid">
          <FormField
            ref={fullNameRef}
            id="full-name"
            name="fullName"
            label="Full name"
            value={formValues.fullName}
            onChange={handleProfileChange}
            error={errors.fullName}
            required
            autoComplete="name"
            placeholder="Alex Morgan"
          />

          <FormField
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            label="Email address"
            value={formValues.email}
            onChange={handleProfileChange}
            error={errors.email}
            required
            autoComplete="email"
            placeholder="alex@example.com"
          />
        </div>
      </fieldset>

      <fieldset className="settings-section" disabled={isSaving}>
        <legend className="section-legend">Password</legend>
        <p className="section-description">
          Leave this field blank to keep your current password. New passwords
          are never stored in your browser.
        </p>

        <PasswordField
          ref={passwordRef}
          id="new-password"
          name="password"
          label="New password (optional)"
          value={password}
          onChange={handlePasswordChange}
          error={errors.password}
          showPassword={showPassword}
          onToggleVisibility={() => setShowPassword((prev) => !prev)}
          hint="Use at least 8 characters with one letter and one number."
          placeholder="Enter a new password"
        />
      </fieldset>

      <fieldset className="settings-section" disabled={isSaving}>
        <legend className="section-legend">Notification preferences</legend>
        <p className="section-description">
          Choose which email notifications you would like to receive.
        </p>

        <div className="toggle-list">
          {NOTIFICATION_OPTIONS.map(({ key, id, label, description }) => (
            <ToggleSwitch
              key={key}
              id={id}
              name={key}
              label={label}
              description={description}
              checked={formValues.notifications[key]}
              onChange={handleNotificationChange(key)}
            />
          ))}
        </div>
      </fieldset>

      <div className="form-actions">
        <div className="actions-status">
          {isDirty ? (
            <span className="unsaved-indicator">You have unsaved changes</span>
          ) : (
            <span className="saved-indicator">All changes saved</span>
          )}
        </div>

        <div className="actions-buttons">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={isSaving}
          >
            Reset
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isDirty || isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>
    </form>
  )
}

export default UserSettingsForm
