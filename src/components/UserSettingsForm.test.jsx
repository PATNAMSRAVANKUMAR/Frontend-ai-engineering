import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import UserSettingsForm from './UserSettingsForm'

const baseValues = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  notifications: {
    email: true,
    productUpdates: false,
    securityAlerts: true,
  },
}

describe('UserSettingsForm', () => {
  it('renders all settings fields and starts clean', () => {
    render(<UserSettingsForm initialValues={baseValues} onSave={vi.fn()} />)

    expect(screen.getByRole('heading', { name: /account settings/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Alex Morgan')
    expect(screen.getByLabelText(/email address/i)).toHaveValue('alex.morgan@example.com')
    expect(screen.getByLabelText(/new password/i)).toHaveValue('')
    expect(screen.getByRole('switch', { name: /email notifications/i })).toBeChecked()
    expect(screen.getByRole('switch', { name: /product updates/i })).not.toBeChecked()
    expect(screen.getByRole('switch', { name: /security alerts/i })).toBeChecked()

    expect(screen.getByText(/all changes saved/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /reset/i })).toBeDisabled()
  })

  it('validates fields on submit and focuses the first invalid field', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<UserSettingsForm initialValues={baseValues} onSave={onSave} />)

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/new password/i)

    await user.clear(nameInput)
    await user.clear(emailInput)
    await user.type(emailInput, 'not-an-email')
    await user.type(passwordInput, 'short')

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(await screen.findByText(/please enter your full name/i)).toBeInTheDocument()
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    expect(
      screen.getByText(/password must be at least 8 characters long/i),
    ).toBeInTheDocument()
    expect(nameInput).toHaveFocus()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('toggles password visibility and displays password strength', async () => {
    const user = userEvent.setup()
    render(<UserSettingsForm initialValues={baseValues} onSave={vi.fn()} />)

    const passwordInput = screen.getByLabelText(/new password/i)
    expect(passwordInput).toHaveAttribute('type', 'password')

    await user.type(passwordInput, 'Str0ng!Pass99')
    expect(screen.getByLabelText(/password strength: strong/i)).toBeInTheDocument()

    const showButton = screen.getByRole('button', { name: /show password/i })
    await user.click(showButton)
    expect(passwordInput).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: /hide password/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('requires letter and number when setting a new password', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<UserSettingsForm initialValues={baseValues} onSave={onSave} />)

    await user.type(screen.getByLabelText(/new password/i), 'onlyletters')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(
      await screen.findByText(/must include at least one letter and one number/i),
    ).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('resets unsaved changes back to saved values', async () => {
    const user = userEvent.setup()
    render(<UserSettingsForm initialValues={baseValues} onSave={vi.fn()} />)

    const nameInput = screen.getByLabelText(/full name/i)
    const productSwitch = screen.getByRole('switch', { name: /product updates/i })

    await user.clear(nameInput)
    await user.type(nameInput, 'Jordan Lee')
    await user.click(productSwitch)

    expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /reset/i }))

    expect(nameInput).toHaveValue('Alex Morgan')
    expect(productSwitch).not.toBeChecked()
    expect(screen.getByText(/all changes saved/i)).toBeInTheDocument()
  })

  it('saves updated settings and clears password input on success', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<UserSettingsForm initialValues={baseValues} onSave={onSave} />)

    const nameInput = screen.getByLabelText(/full name/i)
    const passwordInput = screen.getByLabelText(/new password/i)
    const productSwitch = screen.getByRole('switch', { name: /product updates/i })

    await user.clear(nameInput)
    await user.type(nameInput, '  Sam Rivera  ')
    await user.type(passwordInput, 'SecurePass123')
    await user.click(productSwitch)

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        name: 'Sam Rivera',
        email: 'alex.morgan@example.com',
        password: 'SecurePass123',
        notifications: {
          email: true,
          productUpdates: true,
          securityAlerts: true,
        },
      })
    })

    expect(
      await screen.findByText(/settings saved and password updated/i),
    ).toBeInTheDocument()
    expect(nameInput).toHaveValue('Sam Rivera')
    expect(passwordInput).toHaveValue('')
    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled()
  })

  it('omits password from payload when password field is left blank', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<UserSettingsForm initialValues={baseValues} onSave={onSave} />)

    await user.click(screen.getByRole('switch', { name: /email notifications/i }))
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        name: 'Alex Morgan',
        email: 'alex.morgan@example.com',
        notifications: {
          email: false,
          productUpdates: false,
          securityAlerts: true,
        },
      })
    })
    expect(await screen.findByText(/your settings have been saved/i)).toBeInTheDocument()
  })

  it('shows an error alert when save fails and preserves user input', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockRejectedValue(new Error('Server unavailable.'))
    render(<UserSettingsForm initialValues={baseValues} onSave={onSave} />)

    const nameInput = screen.getByLabelText(/full name/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Taylor Kim')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Server unavailable.')
    expect(nameInput).toHaveValue('Taylor Kim')
    expect(screen.getByRole('button', { name: /save changes/i })).toBeEnabled()
  })
})
