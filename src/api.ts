const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8085/api/v1'
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL ?? 'support@scanplume.site'
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''

export interface User {
  id: string; username: string; email: string; displayName: string; role: 'USER' | 'ADMIN'; plan: 'FREE' | 'PREMIUM'; premiumUntil: string | null
  hasPassword: boolean; googleLinked: boolean; enabled: boolean; createdAt: string; lastSeenAt: string
}
export interface Session { accessToken: string; refreshToken: string; user: User }
export interface Stats {
  users: number; newThisWeek: number; newLastWeek: number; activeToday: number; activeThisWeek: number; activeThisMonth: number
  googleLinked: number; premium: number; turnedOff: number; admins: number; signUps: { day: string; count: number }[]
}
export interface UserPage { items: User[]; page: number; pages: number; total: number }
export type Action = 'TURN_OFF' | 'TURN_ON' | 'EDIT' | 'MAKE_ADMIN' | 'REMOVE_ADMIN' | 'GIVE_PREMIUM' | 'END_PREMIUM' | 'SIGN_OUT' | 'SEND_RESET' | 'DELETE' | 'SETTINGS'
export interface LogEntry { id: string; at: string; admin: string | null; targetId: string | null; target: string | null; action: Action; detail: string }
export interface LogPage { items: LogEntry[]; page: number; pages: number; total: number }
export interface UserDetail { user: User; emailVerified: boolean; sessions: number; log: LogEntry[] }
export interface ServerStatus { startedAt: string; databaseMillis: number; databaseBytes: number; emailReady: boolean; googleReady: boolean }
export interface AdConfig {
  adsEnabled: boolean; actionsBetweenInterstitials: number; minSecondsBetweenInterstitials: number
  quietSecondsAfterReward: number; maxInterstitialsPerDay: number; graceActions: number; minSupportedVersion: number
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

/** Tokens stay in memory, so a reload signs you out. That is deliberate: nothing for an injected script to find in storage. */
let session: Session | null = null
let refreshing: Promise<void> | null = null
export const getSession = () => session

async function send(method: string, path: string, body?: unknown) {
  try {
    return await fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(session && { Authorization: `Bearer ${session.accessToken}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
  }
}

async function refresh() {
  const token = session!.refreshToken
  session = null
  const res = await send('POST', '/auth/refresh', { refreshToken: token })
  if (!res.ok) throw new ApiError(401, 'Your session has ended. Sign in again.')
  session = await res.json()
}

export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res = await send(method, path, body)
  if (res.status === 401 && session && !path.startsWith('/auth/')) {
    // Parallel calls share one refresh: the server ends the session if a refresh token is used twice.
    refreshing ??= refresh().finally(() => { refreshing = null })
    await refreshing
    res = await send(method, path, body)
  }
  if (!res.ok) {
    const e = await res.json().catch(() => null)
    throw new ApiError(res.status, e?.message ?? 'Something went wrong. Try again.')
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}

export async function signIn(identifier: string, password: string) {
  session = null
  return (session = await api<Session>('POST', '/auth/login', { identifier, password }))
}
export async function signInWithGoogle(idToken: string) {
  session = null
  return (session = await api<Session>('POST', '/auth/google', { idToken }))
}
export const forgotPassword = (email: string) => api<void>('POST', '/auth/password/forgot', { email })
export const resetPassword = (email: string, code: string, newPassword: string) => api<void>('POST', '/auth/password/reset', { email, code, newPassword })
/** Every other device is signed out, so this one gets a new session. */
export async function changePassword(currentPassword: string, newPassword: string) {
  session = await api<Session>('POST', '/me/password', { currentPassword, newPassword })
}
export async function signOut() {
  const s = session
  session = null
  if (s) await api('POST', '/auth/logout', { refreshToken: s.refreshToken }).catch(() => {})
}
export const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')
