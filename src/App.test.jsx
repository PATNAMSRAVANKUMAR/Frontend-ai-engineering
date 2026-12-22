import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { SETTINGS_STORAGE_KEY } from './utils/settingsStorage'

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the User Settings heading and form inside main landmark', () => {
    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'User Settings', level: 1 }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument()
  })

  it('persists saved settings across unmount and remount without storing password', async () => {
    const user = userEvent.setup()
    const rawPassword = 'RoundTripPassword1!'
    const { unmount } = render(<App />)

    await user.type(screen.getByLabelText(/full name/i), 'Morgan Patel')
    await user.type(
      screen.getByLabelText(/email address/i),
      'morgan.patel@example.com',
    )
    await user.type(screen.getByLabelText(/new password/i), rawPassword)
    await user.click(screen.getByRole('switch', { name: /product updates/i }))
    await user.click(
      screen.getByRole('switch', { name: /email notifications/i }),
    )
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        'Your settings have been saved.',
      )
    })

    const rawStored = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    expect(rawStored).toBeTruthy()
    expect(rawStored).not.toContain(rawPassword)
    expect(rawStored).not.toContain('password')
    expect(JSON.parse(rawStored)).toEqual({
      fullName: 'Morgan Patel',
      email: 'morgan.patel@example.com',
      notifications: {
        emailNotifications: false,
        productUpdates: true,
        securityAlerts: true,
      },
    })

    unmount()
    render(<App />)

    expect(screen.getByLabelText(/full name/i)).toHaveValue('Morgan Patel')
    expect(screen.getByLabelText(/email address/i)).toHaveValue(
      'morgan.patel@example.com',
    )
    expect(screen.getByLabelText(/new password/i)).toHaveValue('')
    expect(
      screen.getByRole('switch', { name: /email notifications/i }),
    ).not.toBeChecked()
    expect(
      screen.getByRole('switch', { name: /product updates/i }),
    ).toBeChecked()
    expect(
      screen.getByRole('switch', { name: /security alerts/i }),
    ).toBeChecked()
    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled()
  })
})
