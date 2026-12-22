import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, it, expect } from 'vitest'
import App from './App'

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the account settings form', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /account settings/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument()
  })

  it('persists profile and notifications without storing passwords', async () => {
    const user = userEvent.setup()
    render(<App />)

    const nameInput = screen.getByLabelText(/full name/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Morgan Patel')
    await user.type(screen.getByLabelText(/new password/i), 'SuperSecret123')
    await user.click(screen.getByRole('switch', { name: /product updates/i }))
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem('user-settings'))
      expect(saved).toEqual({
        name: 'Morgan Patel',
        email: 'alex.morgan@example.com',
        notifications: {
          email: true,
          productUpdates: false,
          securityAlerts: true,
        },
      })
      expect(saved.password).toBeUndefined()
    })
  })
})
