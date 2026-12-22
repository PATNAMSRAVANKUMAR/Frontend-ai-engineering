const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LETTER_PATTERN = /[A-Za-z]/
const NUMBER_PATTERN = /\d/
const UPPERCASE_PATTERN = /[A-Z]/
const LOWERCASE_PATTERN = /[a-z]/
const SPECIAL_CHAR_PATTERN = /[^A-Za-z0-9\s]/

export const PASSWORD_MIN_LENGTH = 8

export function getPasswordRequirements(password) {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasLetter: LETTER_PATTERN.test(password),
    hasNumber: NUMBER_PATTERN.test(password),
  }
}

export function getPasswordStrength(password) {
  if (!password) {
    return {
      score: 0,
      maxScore: 4,
      label: '',
      level: 'none',
      checks: getPasswordRequirements(''),
    }
  }

  const checks = getPasswordRequirements(password)

  if (
    password.trim().length === 0 ||
    !checks.minLength ||
    !checks.hasLetter ||
    !checks.hasNumber
  ) {
    return {
      score: 1,
      maxScore: 4,
      label: 'Weak',
      level: 'weak',
      checks,
    }
  }

  const hasMixedCase =
    LOWERCASE_PATTERN.test(password) && UPPERCASE_PATTERN.test(password)
  const hasSpecial = SPECIAL_CHAR_PATTERN.test(password)
  const hasLongLength = password.length >= 12

  let score = 2
  if (hasMixedCase || hasLongLength) score += 1
  if (hasSpecial) score += 1

  const clampedScore = Math.min(4, score)
  const tiers = {
    1: { label: 'Weak', level: 'weak' },
    2: { label: 'Fair', level: 'fair' },
    3: { label: 'Good', level: 'good' },
    4: { label: 'Strong', level: 'strong' },
  }

  return {
    score: clampedScore,
    maxScore: 4,
    label: tiers[clampedScore].label,
    level: tiers[clampedScore].level,
    checks,
  }
}

function validatePassword(password) {
  if (password.length === 0) {
    return ''
  }

  if (password.trim().length === 0) {
    return 'Password cannot contain only whitespace.'
  }

  const { minLength, hasLetter, hasNumber } = getPasswordRequirements(password)
  const missing = []

  if (!minLength) {
    missing.push(`at least ${PASSWORD_MIN_LENGTH} characters`)
  }
  if (!hasLetter) {
    missing.push('one letter')
  }
  if (!hasNumber) {
    missing.push('one number')
  }

  if (missing.length === 0) {
    return ''
  }

  if (missing.length === 1) {
    return `Password must include ${missing[0]}.`
  }

  if (missing.length === 2) {
    return `Password must include ${missing[0]} and ${missing[1]}.`
  }

  return `Password must include ${missing[0]}, ${missing[1]}, and ${missing[2]}.`
}

export function validateSettings({ fullName = '', email = '', password = '' }) {
  const errors = {}

  const trimmedName = fullName.trim()
  if (!trimmedName) {
    errors.fullName = 'Full name is required.'
  }

  const trimmedEmail = email.trim()
  if (!trimmedEmail) {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  const passwordError = validatePassword(password)
  if (passwordError) {
    errors.password = passwordError
  }

  return errors
}

export function hasUnsavedChanges(current, saved, password = '') {
  if (password.length > 0) {
    return true
  }

  if (
    current.fullName.trim() !== saved.fullName.trim() ||
    current.email.trim() !== saved.email.trim()
  ) {
    return true
  }

  return (
    current.notifications.emailNotifications !==
      saved.notifications.emailNotifications ||
    current.notifications.productUpdates !==
      saved.notifications.productUpdates ||
    current.notifications.securityAlerts !==
      saved.notifications.securityAlerts
  )
}
