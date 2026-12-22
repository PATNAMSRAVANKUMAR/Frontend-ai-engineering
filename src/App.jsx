import UserSettingsForm from './components/UserSettingsForm'
import './App.css'

function App() {
  return (
    <main className="settings-page">
      <header className="settings-header">
        <h1>User Settings</h1>
        <p className="settings-subtitle">
          Manage your profile information, password security, and notification
          preferences.
        </p>
      </header>

      <UserSettingsForm />
    </main>
  )
}

export default App
