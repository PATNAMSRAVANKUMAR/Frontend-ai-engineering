export const SETTINGS_STORAGE_KEY = 'user-settings.v1'

export const DEFAULT_NOTIFICATIONS = Object.freeze({
  emailNotifications: true,
  productUpdates: false,
  securityAlerts: true,
})

export function createDefaultSettings() {
  return {
    fullName: '',
    email: '',
    notifications: { ...DEFAULT_NOTIFICATIONS },
  }
}

export function sanitizeSettings(value) {
  const defaults = createDefaultSettings()
  if (!value || typeof value !== 'object') {
    return defaults
  }

  const notifications =
    value.notifications && typeof value.notifications === 'object'
      ? value.notifications
      : {}

  return {
    fullName: typeof value.fullName === 'string' ? value.fullName : defaults.fullName,
    email: typeof value.email === 'string' ? value.email : defaults.email,
    notifications: {
      emailNotifications:
        typeof notifications.emailNotifications === 'boolean'
          ? notifications.emailNotifications
          : defaults.notifications.emailNotifications,
      productUpdates:
        typeof notifications.productUpdates === 'boolean'
          ? notifications.productUpdates
          : defaults.notifications.productUpdates,
      securityAlerts:
        typeof notifications.securityAlerts === 'boolean'
          ? notifications.securityAlerts
          : defaults.notifications.securityAlerts,
    },
  }
}

export function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) {
      return createDefaultSettings()
    }
    return sanitizeSettings(JSON.parse(raw))
  } catch {
    return createDefaultSettings()
  }
}

export function saveSettings(settings) {
  // Explicitly whitelist persisted fields so sensitive data such as passwords
  // can never be written to localStorage.
  const sanitized = sanitizeSettings(settings)
  const payload = {
    fullName: sanitized.fullName,
    email: sanitized.email,
    notifications: {
      emailNotifications: sanitized.notifications.emailNotifications,
      productUpdates: sanitized.notifications.productUpdates,
      securityAlerts: sanitized.notifications.securityAlerts,
    },
  }

  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload))
  return payload
}
