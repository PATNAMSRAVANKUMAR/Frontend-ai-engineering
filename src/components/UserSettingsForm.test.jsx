import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import UserSettingsForm from './UserSettingsForm'
import { SETTINGS_STORAGE_KEY } from '../utils/settingsStorage'

function getFormElements() {
  return {
    fullName: screen.getByLabelText(/full name/i),
    email: screen.getByLabelText(/email address/i),
    password: screen.getByLabelText(/new password/i),
    emailNotifications: screen.getByRole('switch', {
      name: /email notifications/i,
    }),
    productUpdates: screen.getByRole('switch', { name: /product updates/i }),
    securityAlerts: screen.getByRole('switch', { name: /security alerts/i }),
    saveButton: screen.getByRole('button', { name: /save changes|saving/i }),
    resetButton: screen.getByRole('button', { name: /reset/i }),
  }
}

describe('UserSettingsForm', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  describe('accessibility and initial state', () => {
    it('renders semantic fieldsets, labeled inputs, switches, and disables Save when clean', () => {
      render(<UserSettingsForm saveDelayMs={0} />)

      expect(screen.getByRole('group', { name: 'Profile' })).toBeInTheDocument()
      expect(
        screen.getByRole('group', { name: 'Password' }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('group', { name: 'Notification preferences' }),
      ).toBeInTheDocument()

      const {
        fullName,
        email,
        password,
        emailNotifications,
        productUpdates,
        securityAlerts,
        saveButton,
        resetButton,
      } = getFormElements()

      expect(fullName).toBeRequired()
      expect(email).toBeRequired()
      expect(password).not.toBeRequired()
      expect(password).toHaveAttribute('type', 'password')

      expect(emailNotifications).toBeChecked()
      expect(productUpdates).not.toBeChecked()
      expect(securityAlerts).toBeChecked()

      expect(saveButton).toBeDisabled()
      expect(resetButton).toBeEnabled()
    })

    it('hydrates saved profile and notifications from localStorage', () => {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          fullName: 'Jordan Lee',
          email: 'jordan@example.com',
          notifications: {
            emailNotifications: false,
            productUpdates: true,
            securityAlerts: false,
          },
        }),
      )

      render(<UserSettingsForm saveDelayMs={0} />)

      const {
        fullName,
        email,
        emailNotifications,
        productUpdates,
        securityAlerts,
        saveButton,
      } = getFormElements()

      expect(fullName).toHaveValue('Jordan Lee')
      expect(email).toHaveValue('jordan@example.com')
      expect(emailNotifications).not.toBeChecked()
      expect(productUpdates).toBeChecked()
      expect(securityAlerts).not.toBeChecked()
      expect(saveButton).toBeDisabled()
    })

    it('falls back safely when localStorage contains corrupted JSON', () => {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, '{not-valid-json')

      render(<UserSettingsForm saveDelayMs={0} />)

      const {
        fullName,
        email,
        emailNotifications,
        productUpdates,
        securityAlerts,
      } = getFormElements()

      expect(fullName).toHaveValue('')
      expect(email).toHaveValue('')
      expect(emailNotifications).toBeChecked()
      expect(productUpdates).not.toBeChecked()
      expect(securityAlerts).toBeChecked()
    })
  })

  describe('profile validation and focus management', () => {
    it('shows required validation messages and focuses full name first when both name and email are missing', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, productUpdates, saveButton } = getFormElements()

      // Toggle a notification so Save becomes enabled with empty required fields.
      await user.click(productUpdates)
      expect(saveButton).toBeEnabled()

      await user.click(saveButton)

      expect(
        screen.getByText('Full name is required.'),
      ).toBeInTheDocument()
      expect(
        screen.getByText('Email address is required.'),
      ).toBeInTheDocument()

      expect(fullName).toHaveAttribute('aria-invalid', 'true')
      expect(email).toHaveAttribute('aria-invalid', 'true')
      expect(fullName).toHaveAccessibleDescription(/Full name is required\./)
      expect(email).toHaveAccessibleDescription(/Email address is required\./)
      expect(fullName).toHaveFocus()
    })

    it('rejects whitespace-only full name and email', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, productUpdates, saveButton } = getFormElements()

      await user.type(fullName, '   ')
      await user.type(email, '   ')
      await user.click(productUpdates)
      await user.click(saveButton)

      expect(screen.getByText('Full name is required.')).toBeInTheDocument()
      expect(
        screen.getByText('Email address is required.'),
      ).toBeInTheDocument()
      expect(fullName).toHaveFocus()
    })

    it('ignores leading or trailing spaces when normalized values match saved settings, and still validates cleared whitespace-only required fields', async () => {
      const user = userEvent.setup()
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          fullName: 'Jordan Lee',
          email: 'jordan@example.com',
          notifications: {
            emailNotifications: true,
            productUpdates: false,
            securityAlerts: true,
          },
        }),
      )

      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, saveButton } = getFormElements()

      await user.type(fullName, ' ')
      await user.clear(email)
      await user.type(email, '  jordan@example.com  ')

      expect(saveButton).toBeDisabled()
      expect(screen.getByText('All changes saved')).toBeInTheDocument()

      await user.clear(fullName)
      await user.type(fullName, '   ')
      expect(saveButton).toBeEnabled()

      await user.click(saveButton)

      expect(screen.getByText('Full name is required.')).toBeInTheDocument()
      expect(fullName).toHaveFocus()
    })

    it('validates malformed email addresses and focuses the email field', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, saveButton } = getFormElements()

      await user.type(fullName, 'Taylor Swift')
      await user.type(email, 'invalid-email')
      await user.click(saveButton)

      expect(
        screen.getByText('Enter a valid email address.'),
      ).toBeInTheDocument()
      expect(email).toHaveAttribute('aria-invalid', 'true')
      expect(email).toHaveFocus()
      expect(window.localStorage.getItem(SETTINGS_STORAGE_KEY)).toBeNull()
    })
  })

  describe('password visibility, validation, and strength', () => {
    it('toggles password visibility while keeping a stable accessible name and updating aria-pressed', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { password } = getFormElements()
      const toggleBtn = screen.getByRole('button', {
        name: 'Password visibility',
      })

      expect(password).toHaveAttribute('type', 'password')
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')

      await user.click(toggleBtn)

      expect(password).toHaveAttribute('type', 'text')
      expect(toggleBtn).toHaveAccessibleName('Password visibility')
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'true')

      await user.click(toggleBtn)
      expect(password).toHaveAttribute('type', 'password')
      expect(toggleBtn).toHaveAccessibleName('Password visibility')
      expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')
    })

    it('rejects whitespace-only password and focuses password field', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, password, saveButton } = getFormElements()

      await user.type(fullName, 'Sam Rivera')
      await user.type(email, 'sam@example.com')
      await user.type(password, '        ')
      await user.click(saveButton)

      expect(
        screen.getByText('Password cannot contain only whitespace.'),
      ).toBeInTheDocument()
      expect(password).toHaveAttribute('aria-invalid', 'true')
      expect(password).toHaveFocus()
      expect(window.localStorage.getItem(SETTINGS_STORAGE_KEY)).toBeNull()
    })

    it('rejects passwords missing length, letter, or number', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, password, saveButton } = getFormElements()

      await user.type(fullName, 'Sam Rivera')
      await user.type(email, 'sam@example.com')

      // Too short and missing number
      await user.type(password, 'abc')
      await user.click(saveButton)
      expect(
        screen.getByText(
          'Password must include at least 8 characters and one number.',
        ),
      ).toBeInTheDocument()

      // Long enough, missing number
      await user.clear(password)
      await user.type(password, 'abcdefgh')
      await user.click(saveButton)
      expect(
        screen.getByText('Password must include one number.'),
      ).toBeInTheDocument()

      // Long enough, missing letter
      await user.clear(password)
      await user.type(password, '12345678')
      await user.click(saveButton)
      expect(
        screen.getByText('Password must include one letter.'),
      ).toBeInTheDocument()
      expect(password).toHaveFocus()
    })

    it('updates the password strength indicator as complexity increases', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { password } = getFormElements()

      await user.type(password, 'abc')
      expect(
        screen.getByRole('progressbar', { name: /password strength/i }),
      ).toHaveAttribute('aria-valuetext', 'Weak')

      await user.clear(password)
      await user.type(password, 'secret12')
      expect(
        screen.getByRole('progressbar', { name: /password strength/i }),
      ).toHaveAttribute('aria-valuetext', 'Fair')

      await user.clear(password)
      await user.type(password, 'Secret12')
      expect(
        screen.getByRole('progressbar', { name: /password strength/i }),
      ).toHaveAttribute('aria-valuetext', 'Good')

      await user.clear(password)
      await user.type(password, 'Secret12!')
      expect(
        screen.getByRole('progressbar', { name: /password strength/i }),
      ).toHaveAttribute('aria-valuetext', 'Strong')
    })

    it.each(['Ab1!', 'aaaaaaaaaaaa!', '123456789012!'])(
      'rates invalid password %s as Weak when length, letter, or number requirements fail',
      async (invalidPassword) => {
        const user = userEvent.setup()
        render(<UserSettingsForm saveDelayMs={0} />)

        const { password } = getFormElements()
        await user.type(password, invalidPassword)

        expect(
          screen.getByRole('progressbar', { name: /password strength/i }),
        ).toHaveAttribute('aria-valuetext', 'Weak')
      },
    )

    it('announces met and not met status for each password requirement', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { password } = getFormElements()
      await user.type(password, 'abcdefgh')

      let items = screen.getAllByRole('listitem')
      expect(items[0]).toHaveTextContent('Met: At least 8 characters')
      expect(items[1]).toHaveTextContent('Met: At least one letter')
      expect(items[2]).toHaveTextContent('Not met: At least one number')

      await user.clear(password)
      await user.type(password, 'Secret12')

      items = screen.getAllByRole('listitem')
      expect(items[0]).toHaveTextContent('Met: At least 8 characters')
      expect(items[1]).toHaveTextContent('Met: At least one letter')
      expect(items[2]).toHaveTextContent('Met: At least one number')
    })
  })

  describe('notification preferences and keyboard interaction', () => {
    it('supports toggling all three switches via click and keyboard Space', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const {
        emailNotifications,
        productUpdates,
        securityAlerts,
        saveButton,
      } = getFormElements()

      expect(saveButton).toBeDisabled()

      await user.click(emailNotifications)
      expect(emailNotifications).not.toBeChecked()
      expect(saveButton).toBeEnabled()

      productUpdates.focus()
      await user.keyboard(' ')
      expect(productUpdates).toBeChecked()

      securityAlerts.focus()
      await user.keyboard(' ')
      expect(securityAlerts).not.toBeChecked()
    })
  })

  describe('save behavior, loading state, persistence, and security', () => {
    it('shows loading feedback, persists profile and notifications, clears password, and never stores password', async () => {
      const user = userEvent.setup()
      let resolveSave
      const onSave = vi.fn(
        () =>
          new Promise((resolve) => {
            resolveSave = resolve
          }),
      )

      render(<UserSettingsForm onSave={onSave} />)

      const {
        fullName,
        email,
        password,
        productUpdates,
        saveButton,
        resetButton,
      } = getFormElements()

      await user.type(fullName, '  Morgan Ellis  ')
      await user.type(email, '  morgan@example.com  ')
      await user.type(password, 'SuperSecret99')
      await user.click(
        screen.getByRole('button', { name: 'Password visibility' }),
      )
      await user.click(productUpdates)

      await user.click(saveButton)

      const savingButton = screen.getByRole('button', { name: /saving/i })
      expect(savingButton).toBeDisabled()
      expect(savingButton).toHaveAttribute('aria-busy', 'true')
      expect(resetButton).toBeDisabled()

      expect(onSave).toHaveBeenCalledTimes(1)
      const payloadPassedToSave = onSave.mock.calls[0][0]
      expect(payloadPassedToSave).toEqual({
        fullName: 'Morgan Ellis',
        email: 'morgan@example.com',
        notifications: {
          emailNotifications: true,
          productUpdates: true,
          securityAlerts: true,
        },
      })
      expect(payloadPassedToSave).not.toHaveProperty('password')

      resolveSave(payloadPassedToSave)

      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(
          'Your settings have been saved.',
        )
      })

      expect(password).toHaveValue('')
      expect(password).toHaveAttribute('type', 'password')
      expect(
        screen.getByRole('button', { name: /save changes/i }),
      ).toBeDisabled()
      expect(resetButton).toBeEnabled()
    })

    it('persists to localStorage via default handler and never includes password', async () => {
      const user = userEvent.setup()
      const rawPassword = 'NeverPersistThis1!'

      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, password, productUpdates, saveButton } =
        getFormElements()

      await user.type(fullName, 'Jamie Chen')
      await user.type(email, 'jamie@example.com')
      await user.type(password, rawPassword)
      await user.click(productUpdates)
      await user.click(saveButton)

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
        fullName: 'Jamie Chen',
        email: 'jamie@example.com',
        notifications: {
          emailNotifications: true,
          productUpdates: true,
          securityAlerts: true,
        },
      })
      expect(password).toHaveValue('')
    })

    it('shows an error alert when saving fails and never writes the password to localStorage', async () => {
      const user = userEvent.setup()
      const rawPassword = 'FailedSavePassword1!'
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage quota exceeded')
      })

      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, password, saveButton } = getFormElements()

      await user.type(fullName, 'Casey Park')
      await user.type(email, 'casey@example.com')
      await user.type(password, rawPassword)
      await user.click(saveButton)

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(
          /Storage quota exceeded/,
        )
      })

      expect(fullName).toHaveValue('Casey Park')
      expect(email).toHaveValue('casey@example.com')
      expect(window.localStorage.getItem(SETTINGS_STORAGE_KEY)).toBeNull()
      expect(saveButton).toBeEnabled()
    })

    it('never leaks password into localStorage when an async onSave rejects', async () => {
      const user = userEvent.setup()
      const rawPassword = 'RejectedSavePassword9!'
      const onSave = vi.fn().mockRejectedValue(new Error('Network error'))

      render(<UserSettingsForm onSave={onSave} />)

      const { fullName, email, password, saveButton } = getFormElements()

      await user.type(fullName, 'Robin Diaz')
      await user.type(email, 'robin@example.com')
      await user.type(password, rawPassword)
      await user.click(saveButton)

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/Network error/)
      })

      const storageValues = Object.values(window.localStorage).join(' ')
      expect(storageValues).not.toContain(rawPassword)
      expect(storageValues).not.toContain('password')
      expect(onSave.mock.calls[0][0]).not.toHaveProperty('password')
    })
  })

  describe('reset behavior', () => {
    it('stays enabled when clean and restores last saved values, clearing password, errors, and status', async () => {
      const user = userEvent.setup()
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          fullName: 'Saved User',
          email: 'saved@example.com',
          notifications: {
            emailNotifications: true,
            productUpdates: false,
            securityAlerts: true,
          },
        }),
      )

      render(<UserSettingsForm saveDelayMs={0} />)

      const {
        fullName,
        email,
        password,
        emailNotifications,
        productUpdates,
        saveButton,
        resetButton,
      } = getFormElements()

      // Available even when there are no unsaved changes.
      expect(resetButton).toBeEnabled()
      expect(saveButton).toBeDisabled()

      // Make edits and trigger validation error.
      await user.clear(fullName)
      await user.clear(email)
      await user.type(email, 'bad-email')
      await user.type(password, 'TempPass1')
      await user.click(
        screen.getByRole('button', { name: 'Password visibility' }),
      )
      await user.click(emailNotifications)
      await user.click(productUpdates)
      await user.click(saveButton)

      expect(screen.getByText('Full name is required.')).toBeInTheDocument()
      expect(
        screen.getByText('Enter a valid email address.'),
      ).toBeInTheDocument()

      await user.click(resetButton)

      expect(fullName).toHaveValue('Saved User')
      expect(email).toHaveValue('saved@example.com')
      expect(password).toHaveValue('')
      expect(password).toHaveAttribute('type', 'password')
      expect(emailNotifications).toBeChecked()
      expect(productUpdates).not.toBeChecked()
      expect(
        screen.queryByText('Full name is required.'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText('Enter a valid email address.'),
      ).not.toBeInTheDocument()
      expect(saveButton).toBeDisabled()
      expect(resetButton).toBeEnabled()
    })

    it('clears success status banner when Reset is clicked after saving', async () => {
      const user = userEvent.setup()
      render(<UserSettingsForm saveDelayMs={0} />)

      const { fullName, email, saveButton, resetButton } = getFormElements()

      await user.type(fullName, 'Devon Brooks')
      await user.type(email, 'devon@example.com')
      await user.click(saveButton)

      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(
          'Your settings have been saved.',
        )
      })

      expect(resetButton).toBeEnabled()
      await user.click(resetButton)

      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(fullName).toHaveValue('Devon Brooks')
      expect(email).toHaveValue('devon@example.com')
    })
  })
})
