'use client'

export const AUTH_SESSION_KEY = 'shelfy.auth-session.v1'

export function getAuthSession() {
  if (typeof window === 'undefined') return null
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export function createAuthSession(email, user = {}) {
  const session = {
    email,
    name: user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.username || email,
    username: user.username,
    accessToken: user.accessToken,
    refreshToken: user.refreshToken,
    signedInAt: new Date().toISOString(),
  }
  window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
  return session
}

export function clearAuthSession() {
  window.localStorage.removeItem(AUTH_SESSION_KEY)
}
