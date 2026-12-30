import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  classes as defaultClasses,
  equipment as defaultEquipment,
  plans as defaultPlans,
  trainers as defaultTrainers,
} from '../data/mock'

export type UserRole = 'owner' | 'member'

export interface User {
  name: string
  email: string
  role: UserRole
  mobile?: string
  dob?: string
  gender?: string
  planId?: string
  expiry?: string
}

export interface Trainer {
  id: number
  name: string
  spec: string
  exp: number
  rating: number
  bio: string
  img: string
}

export interface SubscriptionPlan {
  id: string
  name: string
  price: number
  desc: string
  benefits: string[]
  popular?: boolean
}

export interface EquipmentItem {
  id: number
  name: string
  cat: string
  desc: string
  img: string
  purpose: string
  muscles: string
  level: string
  underMaintenance?: boolean
  maintenanceNote?: string
}

export interface TrainerBooking {
  id: number
  trainerId: number
  trainerName: string
  memberName: string
  memberEmail: string
  preferredDate: string
  preferredTime: string
  notes?: string
  bookedAt: string
  status: 'Confirmed' | 'Cancelled'
}

export interface SessionBooking {
  id: number
  classId: number
  className: string
  trainerName: string
  schedule: string
  memberName: string
  memberEmail: string
  bookedAt: string
}

export interface AttendanceRecord {
  date: string
  time: string
  activity: string
}

export type TrainerAttendanceStatus = 'Present' | 'Absent' | 'Half Day' | 'Leave'

export interface TrainerAttendanceRecord {
  trainerId: number
  trainerName: string
  date: string
  status: TrainerAttendanceStatus
  markedAt: string
}

export interface GymMember {
  id: number
  name: string
  email: string
  mobile?: string
  planName: string
  feeDueDate: string
  feeAmount: number
  feeStatus: 'Paid' | 'Pending' | 'Overdue'
  lastVisitDate: string
  daysAbsent: number
}

export interface NotificationItem {
  id: number
  title: string
  message: string
  time: string
  read: boolean
  category?: 'general' | 'fees' | 'absence'
  recipientName?: string
  recipientEmail?: string
}

export interface ActionResult {
  ok: boolean
  error?: string
}

interface StoredAccount {
  name: string
  email: string
  mobile?: string
  dob?: string
  gender?: string
  password: string
}

const STORAGE_KEYS = {
  user: 'user',
  accounts: 'ironvault_accounts',
  trainers: 'ironvault_trainers',
  plans: 'ironvault_plans',
  equipment: 'ironvault_equipment',
  trainerBookings: 'ironvault_trainer_bookings',
  sessionBookings: 'ironvault_session_bookings',
  attendance: 'ironvault_attendance',
  trainerAttendance: 'ironvault_trainer_attendance',
  notifications: 'ironvault_notifications',
  members: 'ironvault_members',
} as const

export const OWNER_EMAIL = (import.meta.env.VITE_OWNER_EMAIL || 'owner@ironvault.fit').toLowerCase()
const OWNER_PASSWORD = import.meta.env.VITE_OWNER_PASSWORD || 'owner123'

const defaultTrainerBookings: TrainerBooking[] = [
  {
    id: 1,
    trainerId: 1,
    trainerName: 'Vikram Rao',
    memberName: 'Rahul Sharma',
    memberEmail: 'rahul.s@example.com',
    preferredDate: '2026-12-30',
    preferredTime: '07:00',
    notes: 'Powerlifting form check',
    bookedAt: '2026-12-28',
    status: 'Confirmed',
  },
  {
    id: 2,
    trainerId: 2,
    trainerName: 'Priya Nair',
    memberName: 'Ananya Patel',
    memberEmail: 'ananya.p@example.com',
    preferredDate: '2026-12-31',
    preferredTime: '08:30',
    notes: 'Mobility & recovery session',
    bookedAt: '2026-12-28',
    status: 'Confirmed',
  },
]

const defaultSessionBookings: SessionBooking[] = [
  {
    id: 1,
    classId: 3,
    className: 'HIIT',
    trainerName: 'Arjun Mehta',
    schedule: 'Wed 18:00',
    memberName: 'Karthik Reddy',
    memberEmail: 'karthik.r@example.com',
    bookedAt: '2026-12-27',
  },
  {
    id: 2,
    classId: 2,
    className: 'Yoga',
    trainerName: 'Priya Nair',
    schedule: 'Tue 08:00',
    memberName: 'Ananya Patel',
    memberEmail: 'ananya.p@example.com',
    bookedAt: '2026-12-28',
  },
  {
    id: 3,
    classId: 5,
    className: 'Strength Training',
    trainerName: 'Vikram Rao',
    schedule: 'Fri 19:00',
    memberName: 'Rahul Sharma',
    memberEmail: 'rahul.s@example.com',
    bookedAt: '2026-12-28',
  },
]

const defaultMembers: GymMember[] = [
  {
    id: 1,
    name: 'Rahul Sharma',
    email: 'rahul.s@example.com',
    mobile: '+91 98765 11101',
    planName: 'PREMIUM',
    feeDueDate: '2026-12-25',
    feeAmount: 2999,
    feeStatus: 'Overdue',
    lastVisitDate: '2026-12-27',
    daysAbsent: 2,
  },
  {
    id: 2,
    name: 'Ananya Patel',
    email: 'ananya.p@example.com',
    mobile: '+91 98765 22202',
    planName: 'ELITE',
    feeDueDate: '2027-01-10',
    feeAmount: 5499,
    feeStatus: 'Paid',
    lastVisitDate: '2026-12-26',
    daysAbsent: 3,
  },
  {
    id: 3,
    name: 'Karthik Reddy',
    email: 'karthik.r@example.com',
    mobile: '+91 98765 33303',
    planName: 'BASIC',
    feeDueDate: '2026-12-30',
    feeAmount: 1499,
    feeStatus: 'Pending',
    lastVisitDate: '2026-12-29',
    daysAbsent: 0,
  },
  {
    id: 4,
    name: 'Sneha Verma',
    email: 'sneha.v@example.com',
    mobile: '+91 98765 44404',
    planName: 'PREMIUM',
    feeDueDate: '2027-01-15',
    feeAmount: 2999,
    feeStatus: 'Paid',
    lastVisitDate: '2026-12-27',
    daysAbsent: 2,
  },
]

const defaultTrainerAttendance: TrainerAttendanceRecord[] = [
  { trainerId: 1, trainerName: 'Vikram Rao', date: '2026-12-29', status: 'Present', markedAt: '06:55 AM' },
  { trainerId: 2, trainerName: 'Priya Nair', date: '2026-12-29', status: 'Present', markedAt: '07:10 AM' },
  { trainerId: 3, trainerName: 'Arjun Mehta', date: '2026-12-29', status: 'Absent', markedAt: '09:00 AM' },
  { trainerId: 4, trainerName: 'Neha Kapoor', date: '2026-12-29', status: 'Half Day', markedAt: '12:30 PM' },
]

const defaultAttendance: AttendanceRecord[] = [
  { date: '2026-12-27', time: '07:15 AM', activity: 'Strength Training' },
  { date: '2026-12-25', time: '08:00 AM', activity: 'Yoga Class' },
  { date: '2026-12-23', time: '06:05 PM', activity: 'HIIT Session' },
  { date: '2026-12-21', time: '07:30 AM', activity: 'Cardio & Core' },
]

const defaultNotifications: NotificationItem[] = [
  {
    id: 1,
    title: 'Membership Active',
    message: 'Your PREMIUM plan is active through 2027-01-15.',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 2,
    title: 'Upcoming Class Reminder',
    message: 'HIIT with Arjun Mehta starts Wednesday at 18:00.',
    time: '1 day ago',
    read: false,
  },
  {
    id: 3,
    title: 'Welcome to IRONVAULT',
    message: 'Check in at the front desk or from your Attendance tab.',
    time: '5 days ago',
    read: true,
  },
]

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function hydrateUser(): User | null {
  const raw = readJson<Partial<User> | null>(STORAGE_KEYS.user, null)
  if (!raw || !raw.email) return null
  const role: UserRole =
    raw.role === 'owner' && raw.email.toLowerCase() === OWNER_EMAIL ? 'owner' : 'member'
  return {
    name: raw.name || (role === 'owner' ? 'Gym Owner' : 'Member'),
    email: raw.email,
    role,
    mobile: raw.mobile || '',
    dob: raw.dob || '',
    gender: raw.gender || '',
    planId: raw.planId || 'premium',
    expiry: raw.expiry || '2027-01-15',
  }
}

interface GymContextValue {
  user: User | null
  isOwner: boolean
  trainers: Trainer[]
  plans: SubscriptionPlan[]
  equipment: EquipmentItem[]
  trainerBookings: TrainerBooking[]
  sessionBookings: SessionBooking[]
  bookedClassIds: number[]
  members: GymMember[]
  attendance: AttendanceRecord[]
  trainerAttendance: TrainerAttendanceRecord[]
  notifications: NotificationItem[]
  login: (email: string, password: string) => ActionResult & { user?: User }
  signup: (data: Omit<StoredAccount, 'password'> & { password: string }) => ActionResult & { user?: User }
  logout: () => void
  updateProfile: (patch: Partial<Pick<User, 'name' | 'mobile' | 'dob' | 'gender'>>) => ActionResult
  addTrainer: (trainer: Omit<Trainer, 'id'>) => ActionResult
  updateTrainer: (id: number, patch: Partial<Omit<Trainer, 'id'>>) => ActionResult
  deleteTrainer: (id: number) => ActionResult
  addPlan: (plan: SubscriptionPlan) => ActionResult
  updatePlan: (id: string, patch: Partial<Omit<SubscriptionPlan, 'id'>>) => ActionResult
  deletePlan: (id: string) => ActionResult
  addEquipment: (item: Omit<EquipmentItem, 'id'>) => ActionResult
  updateEquipment: (id: number, patch: Partial<Omit<EquipmentItem, 'id'>>) => ActionResult
  toggleEquipmentMaintenance: (id: number, note?: string) => ActionResult
  deleteEquipment: (id: number) => ActionResult
  bookTrainer: (input: {
    trainerId: number
    preferredDate: string
    preferredTime: string
    notes?: string
  }) => ActionResult
  cancelTrainerBooking: (bookingId: number) => ActionResult
  removeTrainerBooking: (bookingId: number) => ActionResult
  toggleClassBooking: (classId: number) => ActionResult
  removeSessionBooking: (bookingId: number) => ActionResult
  checkInToday: (activity?: string) => ActionResult
  markTrainerAttendance: (
    trainerId: number,
    date: string,
    status: TrainerAttendanceStatus,
  ) => ActionResult
  markAllTrainersPresent: (date: string) => ActionResult
  markNotificationRead: (id: number) => void
  markAllNotificationsRead: () => void
  notifyPendingFees: (memberEmail?: string) => ActionResult & { count?: number }
  notifyAbsentMembers: (memberEmail?: string) => ActionResult & { count?: number }
}

const GymContext = createContext<GymContextValue | null>(null)

export function GymProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => hydrateUser())
  const [trainers, setTrainers] = useState<Trainer[]>(() =>
    readJson<Trainer[]>(STORAGE_KEYS.trainers, defaultTrainers),
  )
  const [plans, setPlans] = useState<SubscriptionPlan[]>(() =>
    readJson<SubscriptionPlan[]>(STORAGE_KEYS.plans, defaultPlans),
  )
  const [equipment, setEquipment] = useState<EquipmentItem[]>(() =>
    readJson<EquipmentItem[]>(STORAGE_KEYS.equipment, defaultEquipment),
  )
  const [trainerBookings, setTrainerBookings] = useState<TrainerBooking[]>(() =>
    readJson<TrainerBooking[]>(STORAGE_KEYS.trainerBookings, defaultTrainerBookings),
  )
  const [sessionBookings, setSessionBookings] = useState<SessionBooking[]>(() =>
    readJson<SessionBooking[]>(STORAGE_KEYS.sessionBookings, defaultSessionBookings),
  )
  const [members, setMembers] = useState<GymMember[]>(() =>
    readJson<GymMember[]>(STORAGE_KEYS.members, defaultMembers),
  )
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    readJson<AttendanceRecord[]>(STORAGE_KEYS.attendance, defaultAttendance),
  )
  const [trainerAttendance, setTrainerAttendance] = useState<TrainerAttendanceRecord[]>(() =>
    readJson<TrainerAttendanceRecord[]>(STORAGE_KEYS.trainerAttendance, defaultTrainerAttendance),
  )
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readJson<NotificationItem[]>(STORAGE_KEYS.notifications, defaultNotifications),
  )

  const isOwner = user?.role === 'owner' && user.email.toLowerCase() === OWNER_EMAIL

  const bookedClassIds = user
    ? sessionBookings
        .filter(b => b.memberEmail.toLowerCase() === user.email.toLowerCase())
        .map(b => b.classId)
    : []

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEYS.user)
    }
  }, [user])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.trainers, JSON.stringify(trainers))
  }, [trainers])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans))
  }, [plans])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.equipment, JSON.stringify(equipment))
  }, [equipment])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.trainerBookings, JSON.stringify(trainerBookings))
  }, [trainerBookings])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sessionBookings, JSON.stringify(sessionBookings))
  }, [sessionBookings])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance))
  }, [attendance])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.trainerAttendance, JSON.stringify(trainerAttendance))
  }, [trainerAttendance])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.members, JSON.stringify(members))
  }, [members])

  const login = (emailInput: string, password: string): ActionResult & { user?: User } => {
    const email = emailInput.trim().toLowerCase()
    if (!email || !password) {
      return { ok: false, error: 'Please fill in all fields.' }
    }

    if (email === OWNER_EMAIL) {
      if (password !== OWNER_PASSWORD) {
        return { ok: false, error: 'Invalid owner credentials.' }
      }
      const ownerUser: User = {
        name: 'Gym Owner',
        email: OWNER_EMAIL,
        role: 'owner',
        planId: 'elite',
        expiry: '2099-12-31',
      }
      setUser(ownerUser)
      return { ok: true, user: ownerUser }
    }

    const accounts = readJson<StoredAccount[]>(STORAGE_KEYS.accounts, [])
    const existing = accounts.find(a => a.email.toLowerCase() === email)
    if (existing && existing.password !== password) {
      return { ok: false, error: 'Incorrect password.' }
    }

    const memberUser: User = {
      name: existing?.name || 'Member',
      email: existing?.email || emailInput.trim(),
      role: 'member',
      mobile: existing?.mobile || '',
      dob: existing?.dob || '',
      gender: existing?.gender || '',
      planId: 'premium',
      expiry: '2027-01-15',
    }
    setUser(memberUser)
    return { ok: true, user: memberUser }
  }

  const signup = (
    data: Omit<StoredAccount, 'password'> & { password: string },
  ): ActionResult & { user?: User } => {
    const email = data.email.trim().toLowerCase()
    if (email === OWNER_EMAIL) {
      return { ok: false, error: 'This email is reserved for the gym owner.' }
    }

    const accounts = readJson<StoredAccount[]>(STORAGE_KEYS.accounts, [])
    const filtered = accounts.filter(a => a.email.toLowerCase() !== email)
    const nextAccount: StoredAccount = {
      name: data.name.trim(),
      email: data.email.trim(),
      mobile: data.mobile?.trim() || '',
      dob: data.dob || '',
      gender: data.gender || '',
      password: data.password,
    }
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify([...filtered, nextAccount]))

    const newUser: User = {
      name: nextAccount.name,
      email: nextAccount.email,
      role: 'member',
      mobile: nextAccount.mobile,
      dob: nextAccount.dob,
      gender: nextAccount.gender,
      planId: 'premium',
      expiry: '2027-01-15',
    }
    setUser(newUser)
    setMembers(prev => {
      if (prev.some(m => m.email.toLowerCase() === email)) return prev
      const nextId = prev.reduce((max, m) => Math.max(max, m.id), 0) + 1
      return [
        {
          id: nextId,
          name: newUser.name,
          email: newUser.email,
          mobile: newUser.mobile,
          planName: 'PREMIUM',
          feeDueDate: '2027-01-15',
          feeAmount: 2999,
          feeStatus: 'Pending',
          lastVisitDate: new Date().toISOString().slice(0, 10),
          daysAbsent: 0,
        },
        ...prev,
      ]
    })
    return { ok: true, user: newUser }
  }

  const logout = () => {
    setUser(null)
  }

  const updateProfile = (
    patch: Partial<Pick<User, 'name' | 'mobile' | 'dob' | 'gender'>>,
  ): ActionResult => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const nextName = patch.name !== undefined ? patch.name.trim() : user.name
    if (!nextName) return { ok: false, error: 'Name cannot be empty.' }
    setUser({ ...user, ...patch, name: nextName })
    return { ok: true }
  }

  const requireOwner = (subject: string): ActionResult | null => {
    if (!isOwner) {
      return { ok: false, error: `Only the gym owner can edit ${subject}.` }
    }
    return null
  }

  const addTrainer = (trainer: Omit<Trainer, 'id'>): ActionResult => {
    const denied = requireOwner('trainer profiles')
    if (denied) return denied
    if (!trainer.name.trim() || !trainer.spec.trim()) {
      return { ok: false, error: 'Trainer name and specialization are required.' }
    }
    setTrainers(prev => {
      const nextId = prev.reduce((max, t) => Math.max(max, t.id), 0) + 1
      return [
        ...prev,
        {
          ...trainer,
          id: nextId,
          name: trainer.name.trim(),
          spec: trainer.spec.trim(),
          bio: trainer.bio.trim(),
          img:
            trainer.img.trim() ||
            'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400',
        },
      ]
    })
    return { ok: true }
  }

  const updateTrainer = (id: number, patch: Partial<Omit<Trainer, 'id'>>): ActionResult => {
    const denied = requireOwner('trainer profiles')
    if (denied) return denied
    if (patch.name !== undefined && !patch.name.trim()) {
      return { ok: false, error: 'Trainer name cannot be empty.' }
    }
    setTrainers(prev =>
      prev.map(t =>
        t.id === id
          ? {
              ...t,
              ...patch,
              name: patch.name !== undefined ? patch.name.trim() : t.name,
              spec: patch.spec !== undefined ? patch.spec.trim() : t.spec,
              bio: patch.bio !== undefined ? patch.bio.trim() : t.bio,
              img: patch.img !== undefined ? patch.img.trim() : t.img,
            }
          : t,
      ),
    )
    return { ok: true }
  }

  const deleteTrainer = (id: number): ActionResult => {
    const denied = requireOwner('trainer profiles')
    if (denied) return denied
    setTrainers(prev => prev.filter(t => t.id !== id))
    return { ok: true }
  }

  const addPlan = (plan: SubscriptionPlan): ActionResult => {
    const denied = requireOwner('subscriptions')
    if (denied) return denied
    const name = plan.name.trim().toUpperCase()
    if (!name || plan.price <= 0) {
      return { ok: false, error: 'Plan name and a valid positive price are required.' }
    }
    const slug = (plan.id || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    if (!slug) return { ok: false, error: 'Invalid plan name.' }
    if (plans.some(p => p.id === slug)) {
      return { ok: false, error: 'A subscription plan with that name already exists.' }
    }
    setPlans(prev => [
      ...prev,
      {
        ...plan,
        id: slug,
        name,
        desc: plan.desc.trim(),
        benefits: plan.benefits.map(b => b.trim()).filter(Boolean),
      },
    ])
    return { ok: true }
  }

  const updatePlan = (id: string, patch: Partial<Omit<SubscriptionPlan, 'id'>>): ActionResult => {
    const denied = requireOwner('subscriptions')
    if (denied) return denied
    if (patch.name !== undefined && !patch.name.trim()) {
      return { ok: false, error: 'Plan name cannot be empty.' }
    }
    if (patch.price !== undefined && patch.price <= 0) {
      return { ok: false, error: 'Price must be greater than 0.' }
    }
    setPlans(prev =>
      prev.map(p =>
        p.id === id
          ? {
              ...p,
              ...patch,
              name: patch.name !== undefined ? patch.name.trim().toUpperCase() : p.name,
              desc: patch.desc !== undefined ? patch.desc.trim() : p.desc,
              benefits:
                patch.benefits !== undefined
                  ? patch.benefits.map(b => b.trim()).filter(Boolean)
                  : p.benefits,
            }
          : p,
      ),
    )
    return { ok: true }
  }

  const deletePlan = (id: string): ActionResult => {
    const denied = requireOwner('subscriptions')
    if (denied) return denied
    setPlans(prev => prev.filter(p => p.id !== id))
    return { ok: true }
  }

  const addEquipment = (item: Omit<EquipmentItem, 'id'>): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    if (!item.name.trim() || !item.cat.trim()) {
      return { ok: false, error: 'Equipment name and category are required.' }
    }
    setEquipment(prev => {
      const nextId = prev.reduce((max, e) => Math.max(max, e.id), 0) + 1
      return [
        ...prev,
        {
          ...item,
          id: nextId,
          name: item.name.trim(),
          cat: item.cat.trim(),
          desc: item.desc.trim(),
          purpose: item.purpose.trim(),
          muscles: item.muscles.trim(),
          level: item.level.trim() || 'Beginner',
          img:
            item.img.trim() ||
            'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400',
          underMaintenance: Boolean(item.underMaintenance),
          maintenanceNote: item.maintenanceNote?.trim() || '',
        },
      ]
    })
    return { ok: true }
  }

  const updateEquipment = (
    id: number,
    patch: Partial<Omit<EquipmentItem, 'id'>>,
  ): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    if (patch.name !== undefined && !patch.name.trim()) {
      return { ok: false, error: 'Equipment name cannot be empty.' }
    }
    setEquipment(prev =>
      prev.map(e =>
        e.id === id
          ? {
              ...e,
              ...patch,
              name: patch.name !== undefined ? patch.name.trim() : e.name,
              cat: patch.cat !== undefined ? patch.cat.trim() : e.cat,
              desc: patch.desc !== undefined ? patch.desc.trim() : e.desc,
              purpose: patch.purpose !== undefined ? patch.purpose.trim() : e.purpose,
              muscles: patch.muscles !== undefined ? patch.muscles.trim() : e.muscles,
              level: patch.level !== undefined ? patch.level.trim() : e.level,
              img: patch.img !== undefined ? patch.img.trim() : e.img,
              underMaintenance:
                patch.underMaintenance !== undefined
                  ? Boolean(patch.underMaintenance)
                  : Boolean(e.underMaintenance),
              maintenanceNote:
                patch.maintenanceNote !== undefined
                  ? patch.maintenanceNote.trim()
                  : e.maintenanceNote || '',
            }
          : e,
      ),
    )
    return { ok: true }
  }

  const toggleEquipmentMaintenance = (id: number, note?: string): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    setEquipment(prev =>
      prev.map(e => {
        if (e.id !== id) return e
        const nextFlag = !e.underMaintenance
        return {
          ...e,
          underMaintenance: nextFlag,
          maintenanceNote: nextFlag ? (note !== undefined ? note.trim() : e.maintenanceNote || '') : '',
        }
      }),
    )
    return { ok: true }
  }

  const deleteEquipment = (id: number): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    setEquipment(prev => prev.filter(e => e.id !== id))
    return { ok: true }
  }

  const bookTrainer = (input: {
    trainerId: number
    preferredDate: string
    preferredTime: string
    notes?: string
  }): ActionResult => {
    if (!user) {
      return { ok: false, error: 'Please log in to book a trainer.' }
    }
    const trainer = trainers.find(t => t.id === input.trainerId)
    if (!trainer) return { ok: false, error: 'Trainer not found.' }
    if (!input.preferredDate || !input.preferredTime) {
      return { ok: false, error: 'Please choose a preferred date and time.' }
    }
    const bookedAt = new Date().toISOString().slice(0, 10)
    setTrainerBookings(prev => {
      const nextId = prev.reduce((max, b) => Math.max(max, b.id), 0) + 1
      return [
        {
          id: nextId,
          trainerId: trainer.id,
          trainerName: trainer.name,
          memberName: user.name,
          memberEmail: user.email,
          preferredDate: input.preferredDate,
          preferredTime: input.preferredTime,
          notes: input.notes?.trim() || '',
          bookedAt,
          status: 'Confirmed',
        },
        ...prev,
      ]
    })
    return { ok: true }
  }

  const cancelTrainerBooking = (bookingId: number): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in first.' }
    const booking = trainerBookings.find(b => b.id === bookingId)
    if (!booking) return { ok: false, error: 'Booking not found.' }
    if (!isOwner && booking.memberEmail.toLowerCase() !== user.email.toLowerCase()) {
      return { ok: false, error: 'You can only cancel your own bookings.' }
    }
    setTrainerBookings(prev =>
      prev.map(b => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)),
    )
    return { ok: true }
  }

  const removeTrainerBooking = (bookingId: number): ActionResult => {
    const denied = requireOwner('trainer bookings')
    if (denied) return denied
    setTrainerBookings(prev => prev.filter(b => b.id !== bookingId))
    return { ok: true }
  }

  const toggleClassBooking = (classId: number): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to book a session.' }
    const cls = defaultClasses.find(c => c.id === classId)
    if (!cls) return { ok: false, error: 'Class not found.' }

    const existing = sessionBookings.find(
      b => b.classId === classId && b.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    if (existing) {
      setSessionBookings(prev => prev.filter(b => b.id !== existing.id))
      return { ok: true }
    }
    const bookedAt = new Date().toISOString().slice(0, 10)
    setSessionBookings(prev => {
      const nextId = prev.reduce((max, b) => Math.max(max, b.id), 0) + 1
      return [
        {
          id: nextId,
          classId: cls.id,
          className: cls.name,
          trainerName: cls.trainer,
          schedule: `${cls.date} ${cls.time}`,
          memberName: user.name,
          memberEmail: user.email,
          bookedAt,
        },
        ...prev,
      ]
    })
    return { ok: true }
  }

  const removeSessionBooking = (bookingId: number): ActionResult => {
    const denied = requireOwner('session bookings')
    if (denied) return denied
    setSessionBookings(prev => prev.filter(b => b.id !== bookingId))
    return { ok: true }
  }

  const checkInToday = (activity = 'Gym Floor Workout'): ActionResult => {
    const now = new Date()
    const date = now.toISOString().slice(0, 10)
    if (attendance.some(a => a.date === date)) {
      return { ok: false, error: 'You have already checked in today.' }
    }
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setAttendance(prev => [{ date, time, activity }, ...prev])
    return { ok: true }
  }

  const markTrainerAttendance = (
    trainerId: number,
    date: string,
    status: TrainerAttendanceStatus,
  ): ActionResult => {
    const denied = requireOwner('trainer attendance')
    if (denied) return denied
    const trainer = trainers.find(t => t.id === trainerId)
    if (!trainer) return { ok: false, error: 'Trainer not found.' }
    if (!date) return { ok: false, error: 'Please select a valid date.' }
    const markedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setTrainerAttendance(prev => {
      const rest = prev.filter(r => !(r.trainerId === trainerId && r.date === date))
      return [{ trainerId, trainerName: trainer.name, date, status, markedAt }, ...rest]
    })
    return { ok: true }
  }

  const markAllTrainersPresent = (date: string): ActionResult => {
    const denied = requireOwner('trainer attendance')
    if (denied) return denied
    if (!date) return { ok: false, error: 'Please select a valid date.' }
    const markedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setTrainerAttendance(prev => {
      const rest = prev.filter(r => r.date !== date)
      const added: TrainerAttendanceRecord[] = trainers.map(t => ({
        trainerId: t.id,
        trainerName: t.name,
        date,
        status: 'Present',
        markedAt,
      }))
      return [...added, ...rest]
    })
    return { ok: true }
  }

  const markNotificationRead = (id: number) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const notifyPendingFees = (memberEmail?: string): ActionResult & { count?: number } => {
    const denied = requireOwner('member fee notifications')
    if (denied) return denied
    const targets = memberEmail
      ? members.filter(m => m.email.toLowerCase() === memberEmail.toLowerCase())
      : members.filter(m => m.feeStatus === 'Pending' || m.feeStatus === 'Overdue')
    if (targets.length === 0) {
      return { ok: false, error: 'No members currently have pending or overdue fees.' }
    }
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setNotifications(prev => {
      let nextId = prev.reduce((max, n) => Math.max(max, n.id), 0) + 1
      const added: NotificationItem[] = targets.map(m => ({
        id: nextId++,
        title: `Fee Reminder — ${m.name}`,
        message: `Your ${m.planName} membership fee of ₹${m.feeAmount} is ${m.feeStatus.toLowerCase()} (due ${m.feeDueDate}). Please complete payment to avoid interruption.`,
        time: `Just now • ${nowTime}`,
        read: false,
        category: 'fees',
        recipientName: m.name,
        recipientEmail: m.email,
      }))
      return [...added, ...prev]
    })
    return { ok: true, count: targets.length }
  }

  const notifyAbsentMembers = (memberEmail?: string): ActionResult & { count?: number } => {
    const denied = requireOwner('absence notifications')
    if (denied) return denied
    const targets = memberEmail
      ? members.filter(m => m.email.toLowerCase() === memberEmail.toLowerCase())
      : members.filter(m => m.daysAbsent >= 2)
    if (targets.length === 0) {
      return { ok: false, error: 'No members have been absent for 2 or more days.' }
    }
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setNotifications(prev => {
      let nextId = prev.reduce((max, n) => Math.max(max, n.id), 0) + 1
      const added: NotificationItem[] = targets.map(m => ({
        id: nextId++,
        title: `Absence Alert (${m.daysAbsent} days) — ${m.name}`,
        message: `We missed you at IRONVAULT! You have been absent for ${m.daysAbsent} day${m.daysAbsent === 1 ? '' : 's'} (last visit: ${m.lastVisitDate}). Let us know if you need help getting back on track!`,
        time: `Just now • ${nowTime}`,
        read: false,
        category: 'absence',
        recipientName: m.name,
        recipientEmail: m.email,
      }))
      return [...added, ...prev]
    })
    return { ok: true, count: targets.length }
  }

  return (
    <GymContext.Provider
      value={{
        user,
        isOwner,
        trainers,
        plans,
        equipment,
        trainerBookings,
        sessionBookings,
        bookedClassIds,
        members,
        attendance,
        trainerAttendance,
        notifications,
        login,
        signup,
        logout,
        updateProfile,
        addTrainer,
        updateTrainer,
        deleteTrainer,
        addPlan,
        updatePlan,
        deletePlan,
        addEquipment,
        updateEquipment,
        toggleEquipmentMaintenance,
        deleteEquipment,
        bookTrainer,
        cancelTrainerBooking,
        removeTrainerBooking,
        toggleClassBooking,
        removeSessionBooking,
        checkInToday,
        markTrainerAttendance,
        markAllTrainersPresent,
        markNotificationRead,
        markAllNotificationsRead,
        notifyPendingFees,
        notifyAbsentMembers,
      }}
    >
      {children}
    </GymContext.Provider>
  )
}

export function useGym() {
  const ctx = useContext(GymContext)
  if (!ctx) throw new Error('useGym must be used within GymProvider')
  return ctx
}
