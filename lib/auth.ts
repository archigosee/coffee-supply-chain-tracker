import { cookies } from "next/headers"
import { type User, type UserRole, ROLE_PERMISSIONS } from "./types"

// Session type
export interface Session {
  userId: string
  email: string
  role: UserRole
  fullName: string
  organizationName?: string
  expiresAt: Date
}

// Mock user data for demo (in production, this would come from the database)
const DEMO_USERS: Record<string, User & { passwordHash: string }> = {
  "farmer@demo.com": {
    id: "1",
    email: "farmer@demo.com",
    passwordHash: "demo",
    fullName: "Abebe Kebede",
    role: "farmer",
    organizationName: "Sidamo Highland Farm",
    region: "Sidamo",
    woreda: "Dale",
    kebele: "Chuko",
    isActive: true,
    isVerified: true,
    mfaEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  "coop@demo.com": {
    id: "2",
    email: "coop@demo.com",
    passwordHash: "demo",
    fullName: "Mulu Girma",
    role: "cooperative_admin",
    organizationName: "Yirgacheffe Coffee Cooperative",
    region: "Yirgacheffe",
    isActive: true,
    isVerified: true,
    mfaEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  "exporter@demo.com": {
    id: "3",
    email: "exporter@demo.com",
    passwordHash: "demo",
    fullName: "Sara Tesfaye",
    role: "exporter",
    organizationName: "Ethiopian Coffee Export PLC",
    licenseNumber: "ECE-2024-0012",
    isActive: true,
    isVerified: true,
    mfaEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  "gov@demo.com": {
    id: "4",
    email: "gov@demo.com",
    passwordHash: "demo",
    fullName: "Dawit Haile",
    role: "government_certifier",
    organizationName: "Ethiopian Coffee & Tea Authority",
    isActive: true,
    isVerified: true,
    mfaEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  "admin@demo.com": {
    id: "5",
    email: "admin@demo.com",
    passwordHash: "demo",
    fullName: "System Administrator",
    role: "platform_admin",
    organizationName: "Coffee Origins Tracker",
    isActive: true,
    isVerified: true,
    mfaEnabled: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get("session")

  if (!sessionCookie) return null

  try {
    const session = JSON.parse(sessionCookie.value) as Session
    if (new Date(session.expiresAt) < new Date()) {
      return null
    }
    return session
  } catch {
    return null
  }
}

export async function createSession(email: string, password: string): Promise<Session | null> {
  const user = DEMO_USERS[email]

  if (!user || user.passwordHash !== password) {
    return null
  }

  const session: Session = {
    userId: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
    organizationName: user.organizationName,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  }

  const cookieStore = await cookies()
  cookieStore.set("session", JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: session.expiresAt,
  })

  return session
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete("session")
}

export function hasPermission(role: UserRole, permission: string): boolean {
  const permissions = ROLE_PERMISSIONS[role] || []
  return permissions.includes(permission)
}

export function getUser(email: string): User | null {
  const user = DEMO_USERS[email]
  if (!user) return null

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...userWithoutPassword } = user
  return userWithoutPassword
}

// Maps a Postgres users.email to the app's demo user id (session.userId). Users with no app login keep their email.
export function demoUserIdForEmail(email: string): string {
  return DEMO_USERS[email]?.id ?? email
}
