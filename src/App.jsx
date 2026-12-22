import UserSettingsForm from './components/UserSettingsForm'
import './App.css'

const STORAGE_KEY = 'user-settings'

const DEFAULT_SETTINGS = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  notifications: {
    email: true,
    productUpdates: true,
    securityAlerts: true,
  },
}

function loadInitialSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      name: typeof parsed.name === 'string' ? parsed.name : DEFAULT_SETTINGS.name,
      email: typeof parsed.email === 'string' ? parsed.email : DEFAULT_SETTINGS.email,
      notifications: {
        email: parsed.notifications?.email ?? DEFAULT_SETTINGS.notifications.email,
        productUpdates:
          parsed.notifications?.productUpdates ??
          DEFAULT_SETTINGS.notifications.productUpdates,
        securityAlerts:
          parsed.notifications?.securityAlerts ??
          DEFAULT_SETTINGS.notifications.securityAlerts,
      },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

async function persistSettings(payload) {
  await new Promise((resolve) => setTimeout(resolve, 400))

  // Only persist non-sensitive preferences; never store passwords in localStorage.
  const safeSettings = {
    name: payload.name,
    email: payload.email,
    notifications: payload.notifications,
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSettings))
}

function App() {
  const initialValues = loadInitialSettings()

  return (
    <main className="app-shell">
      <UserSettingsForm initialValues={initialValues} onSave={persistSettings} />
    </main>
  )
}

export default App
