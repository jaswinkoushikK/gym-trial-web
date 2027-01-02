import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  classes as defaultClasses,
  equipment as defaultEquipment,
  plans as defaultPlans,
  trainers as defaultTrainers,
} from '../data/mock'
import { supabase } from '../lib/supabase'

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

export interface GymClass {
  id: number
  name: string
  trainer: string
  date: string
  time: string
  dur: number
  seats: number
  desc: string
  isPersonalTraining?: boolean
  ptPlanId?: number | null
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
  expiry?: string
}

export interface NotificationItem {
  id: number
  title: string
  message: string
  time: string
  read: boolean
  category?: 'general' | 'fees' | 'absence' | 'expiry'
  recipientName?: string
  recipientEmail?: string
}

export interface DietPlan {
  id: number
  name: string
  goal: string
  price: number
  durationDays: number
  calories: string
  desc: string
  meals: string[]
}

export type DietPurchaseStatus = 'Pending' | 'Approved' | 'Rejected'

export interface DietPlanPurchase {
  id: number
  dietPlanId: number | null
  dietPlanName: string
  pricePaid: number
  memberName: string
  memberEmail: string
  purchasedAt: string
  status: DietPurchaseStatus
}

export interface PtPlan {
  id: number
  name: string
  trainerName: string
  price: number
  durationDays: number
  sessionCount: number
  sessionsEnabled?: number
  desc: string
  features: string[]
}

export interface PtPurchase {
  id: number
  ptPlanId: number
  ptPlanName: string
  trainerName: string
  pricePaid: number
  memberName: string
  memberEmail: string
  purchasedAt: string
  sessionsUsed: number
  status: DietPurchaseStatus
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
  classes: 'ironvault_classes',
  equipment: 'ironvault_equipment',
  trainerBookings: 'ironvault_trainer_bookings',
  sessionBookings: 'ironvault_session_bookings',
  attendance: 'ironvault_attendance',
  trainerAttendance: 'ironvault_trainer_attendance',
  notifications: 'ironvault_notifications',
  members: 'ironvault_members',
  dietPlans: 'ironvault_diet_plans',
  dietPlanPurchases: 'ironvault_diet_plan_purchases',
  ptPlans: 'ironvault_pt_plans',
  ptPurchases: 'ironvault_pt_purchases',
} as const

export const OWNER_EMAIL = (import.meta.env.VITE_OWNER_EMAIL || 'owner@ironvault.fit').toLowerCase()
const OWNER_PASSWORD = import.meta.env.VITE_OWNER_PASSWORD || 'owner123'

const defaultTrainerBookings: TrainerBooking[] = []

const defaultSessionBookings: SessionBooking[] = []

const defaultMembers: GymMember[] = []

const defaultTrainerAttendance: TrainerAttendanceRecord[] = []

const defaultAttendance: AttendanceRecord[] = []

const defaultNotifications: NotificationItem[] = []

const defaultDietPlans: DietPlan[] = [
  {
    id: 1,
    name: 'Lean Fat Loss Plan',
    goal: 'Fat Loss',
    price: 999,
    durationDays: 30,
    calories: '1800 kcal/day',
    desc: 'High-protein calorie deficit plan crafted for steady fat loss while keeping muscle.',
    meals: [
      'Breakfast: 3 egg whites + 1 whole egg, oats (50g) & berries',
      'Mid-Morning: Green tea + 10 almonds',
      'Lunch: Grilled chicken breast / paneer (150g), brown rice (1 cup) & salad',
      'Evening Snack: Greek yogurt / roasted chana + black coffee',
      'Dinner: Baked fish / tofu (150g) with sautéed broccoli, zucchini & spinach',
    ],
  },
  {
    id: 2,
    name: 'Muscle Gain Bulk Plan',
    goal: 'Muscle Gain',
    price: 1299,
    durationDays: 30,
    calories: '2800 kcal/day',
    desc: 'Structured calorie surplus with balanced carbs and high protein for clean lean mass.',
    meals: [
      'Breakfast: 4 whole eggs, 2 whole-wheat toasts, peanut butter & banana shake',
      'Mid-Morning: Whey protein scoop + handful of mixed nuts & dates',
      'Lunch: Chicken breast / soya chunks (200g), basmati rice (1.5 cups) & dal',
      'Pre-Workout: Sweet potato (150g) or banana + black coffee',
      'Dinner: Lean beef / paneer bhurji (200g), 2 chapatis & mixed vegetables',
    ],
  },
  {
    id: 3,
    name: 'Balanced Maintenance Plan',
    goal: 'Maintenance',
    price: 799,
    durationDays: 30,
    calories: '2200 kcal/day',
    desc: 'Sustainable daily nutrition for energy, recovery, and overall athletic performance.',
    meals: [
      'Breakfast: Vegetable omelette / moong dal chilla + 1 fruit',
      'Mid-Morning: Sprouts chaat or buttermilk',
      'Lunch: 2 chapatis, dal/chicken curry, curd & cucumber salad',
      'Evening Snack: Fruit smoothie or boiled eggs (2)',
      'Dinner: Quinoa / rice bowl with grilled veggies & paneer / fish',
    ],
  },
]

const defaultDietPlanPurchases: DietPlanPurchase[] = []

const defaultPtPlans: PtPlan[] = [
  {
    id: 1,
    name: '1-on-1 Strength Mastery',
    trainerName: 'Vikram Rao',
    price: 4999,
    durationDays: 30,
    sessionCount: 12,
    desc: 'Dedicated personal coaching for powerlifting, hypertrophy, and form correction.',
    features: [
      '12 private 1-on-1 training sessions',
      'Weekly strength progress tracking',
      'Custom progressive overload program',
      'Priority slot booking with Vikram Rao',
    ],
  },
  {
    id: 2,
    name: 'Total Transformation PT',
    trainerName: 'Arjun Mehta',
    price: 6499,
    durationDays: 30,
    sessionCount: 16,
    desc: 'High-intensity fat loss and conditioning with a dedicated coach.',
    features: [
      '16 private 1-on-1 HIIT & cardio sessions',
      'Bi-weekly body composition checks',
      'Daily accountability check-ins',
      'Priority slot booking with Arjun Mehta',
    ],
  },
  {
    id: 3,
    name: 'Mobility & Yoga Coaching',
    trainerName: 'Priya Nair',
    price: 3999,
    durationDays: 30,
    sessionCount: 10,
    desc: 'Private posture, flexibility, and mindful recovery sessions.',
    features: [
      '10 private 1-on-1 yoga & mobility sessions',
      'Joint & posture assessment',
      'Guided breathwork & recovery routines',
      'Flexible morning/evening timing',
    ],
  },
]

const defaultPtPurchases: PtPurchase[] = []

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

const DATA_VERSION_KEY = 'ironvault_data_version'
const CURRENT_DATA_VERSION = 'clean-v2'

function clearStaleTrialCache() {
  try {
    if (localStorage.getItem(DATA_VERSION_KEY) !== CURRENT_DATA_VERSION) {
      localStorage.removeItem(STORAGE_KEYS.trainerBookings)
      localStorage.removeItem(STORAGE_KEYS.sessionBookings)
      localStorage.removeItem(STORAGE_KEYS.members)
      localStorage.removeItem(STORAGE_KEYS.attendance)
      localStorage.removeItem(STORAGE_KEYS.trainerAttendance)
      localStorage.removeItem(STORAGE_KEYS.notifications)
      localStorage.setItem(DATA_VERSION_KEY, CURRENT_DATA_VERSION)
    }
  } catch {
    // ignore storage errors
  }
}

clearStaleTrialCache()

function syncError(scope: string, error: { message: string } | null) {
  if (error) console.warn(`[Supabase ${scope}]`, error.message)
}

interface GymContextValue {
  user: User | null
  isOwner: boolean
  dbConnected: boolean
  trainers: Trainer[]
  plans: SubscriptionPlan[]
  classes: GymClass[]
  equipment: EquipmentItem[]
  trainerBookings: TrainerBooking[]
  sessionBookings: SessionBooking[]
  bookedClassIds: number[]
  members: GymMember[]
  attendance: AttendanceRecord[]
  trainerAttendance: TrainerAttendanceRecord[]
  notifications: NotificationItem[]
  dietPlans: DietPlan[]
  dietPlanPurchases: DietPlanPurchase[]
  ptPlans: PtPlan[]
  ptPurchases: PtPurchase[]
  customDietPrice: number
  refreshData: () => Promise<void>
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
  addClass: (cls: Omit<GymClass, 'id'>) => ActionResult
  updateClass: (id: number, patch: Partial<Omit<GymClass, 'id'>>) => ActionResult
  addClassSlots: (id: number, extraSlots: number) => ActionResult
  deleteClass: (id: number) => ActionResult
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
  notifyExpiringMembers: (
    memberEmail?: string,
    withinDays?: number,
  ) => ActionResult & { count?: number }
  addDietPlan: (plan: Omit<DietPlan, 'id'>) => ActionResult
  updateDietPlan: (id: number, patch: Partial<Omit<DietPlan, 'id'>>) => ActionResult
  deleteDietPlan: (id: number) => ActionResult
  purchaseDietPlan: (dietPlanId: number) => ActionResult
  requestCustomDietPlan: () => ActionResult
  updateCustomDietPrice: (price: number) => ActionResult
  updateDietPurchaseStatus: (purchaseId: number, status: DietPurchaseStatus) => ActionResult
  getDietPlanStatus: (dietPlanId: number | null) => DietPurchaseStatus | 'None'
  hasPurchasedDietPlan: (dietPlanId: number) => boolean
  addPtPlan: (plan: Omit<PtPlan, 'id'>) => ActionResult
  updatePtPlan: (id: number, patch: Partial<Omit<PtPlan, 'id'>>) => ActionResult
  deletePtPlan: (id: number) => ActionResult
  requestPtPlan: (ptPlanId: number) => ActionResult
  updatePtPurchaseStatus: (purchaseId: number, status: DietPurchaseStatus) => ActionResult
  getPtPlanStatus: (ptPlanId: number) => DietPurchaseStatus | 'None'
  getPtPurchaseForUser: (ptPlanId: number) => PtPurchase | undefined
  hasApprovedPtAccess: (ptPlanId?: number | null) => boolean
  enablePtSessions: (ptPlanId: number, targetCount?: number) => Promise<ActionResult & { count?: number }>
  bookPtSessionCount: (ptPlanId: number) => ActionResult
  adjustPtSessionsUsed: (purchaseId: number, delta: number) => ActionResult
}

const GymContext = createContext<GymContextValue | null>(null)

export function GymProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => hydrateUser())
  const [dbConnected, setDbConnected] = useState(false)
  const [trainers, setTrainers] = useState<Trainer[]>(() =>
    readJson<Trainer[]>(STORAGE_KEYS.trainers, defaultTrainers),
  )
  const [plans, setPlans] = useState<SubscriptionPlan[]>(() =>
    readJson<SubscriptionPlan[]>(STORAGE_KEYS.plans, defaultPlans),
  )
  const [classes, setClasses] = useState<GymClass[]>(() =>
    readJson<GymClass[]>(STORAGE_KEYS.classes, defaultClasses),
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
  const [dietPlans, setDietPlans] = useState<DietPlan[]>(() =>
    readJson<DietPlan[]>(STORAGE_KEYS.dietPlans, defaultDietPlans),
  )
  const [dietPlanPurchases, setDietPlanPurchases] = useState<DietPlanPurchase[]>(() =>
    readJson<DietPlanPurchase[]>(STORAGE_KEYS.dietPlanPurchases, defaultDietPlanPurchases),
  )
  const [customDietPrice, setCustomDietPrice] = useState<number>(() =>
    readJson<number>('ironvault_custom_diet_price', 1499),
  )
  const [ptPlans, setPtPlans] = useState<PtPlan[]>(() =>
    readJson<PtPlan[]>(STORAGE_KEYS.ptPlans, defaultPtPlans),
  )
  const [ptPurchases, setPtPurchases] = useState<PtPurchase[]>(() =>
    readJson<PtPurchase[]>(STORAGE_KEYS.ptPurchases, defaultPtPurchases),
  )

  const isOwner = user?.role === 'owner' && user.email.toLowerCase() === OWNER_EMAIL

  const bookedClassIds = user
    ? sessionBookings
        .filter(b => b.memberEmail.toLowerCase() === user.email.toLowerCase())
        .map(b => b.classId)
    : []

  const fetchAllFromSupabase = async () => {
    const client = supabase
    if (!client) return
    const [
      plansRes,
      trainersRes,
      classesRes,
      equipmentRes,
      membersRes,
      tbRes,
      sbRes,
      taRes,
      maRes,
      notifRes,
      dietRes,
      dietPurchasesRes,
      ptPlansRes,
      ptPurchasesRes,
    ] = await Promise.all([
      client.from('plans').select('*').order('price', { ascending: true }),
      client.from('trainers').select('*').order('id', { ascending: true }),
      client.from('classes').select('*').order('id', { ascending: true }),
      client.from('equipment').select('*').order('id', { ascending: true }),
      client.from('members').select('*').order('id', { ascending: true }),
      client.from('trainer_bookings').select('*').order('id', { ascending: false }),
      client.from('session_bookings').select('*').order('id', { ascending: true }),
      client.from('trainer_attendance').select('*').order('attendance_date', { ascending: false }),
      client.from('member_attendance').select('*').order('check_in_date', { ascending: false }),
      client.from('notifications').select('*').order('id', { ascending: false }),
      client.from('diet_plans').select('*').order('id', { ascending: true }),
      client.from('diet_plan_purchases').select('*').order('id', { ascending: false }),
      client.from('pt_plans').select('*').order('id', { ascending: true }),
      client.from('pt_purchases').select('*').order('id', { ascending: false }),
    ])

    const anyOk =
      !plansRes.error ||
      !trainersRes.error ||
      !equipmentRes.error ||
      !tbRes.error ||
      !sbRes.error
    if (anyOk) setDbConnected(true)

    if (!plansRes.error && plansRes.data && plansRes.data.length > 0) {
      setPlans(
        plansRes.data.map(p => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
          desc: p.description || '',
          benefits: Array.isArray(p.benefits) ? p.benefits : [],
          popular: Boolean(p.popular),
        })),
      )
    }
    if (!trainersRes.error && trainersRes.data && trainersRes.data.length > 0) {
      setTrainers(
        trainersRes.data.map(t => ({
          id: Number(t.id),
          name: t.name,
          spec: t.spec,
          exp: Number(t.exp),
          rating: Number(t.rating),
          bio: t.bio || '',
          img: t.img || '',
        })),
      )
    }
    if (!classesRes.error && classesRes.data && classesRes.data.length > 0) {
      setClasses(
        classesRes.data.map(c => ({
          id: Number(c.id),
          name: c.name,
          trainer: c.trainer_name,
          date: c.day_label,
          time: c.start_time,
          dur: Number(c.duration_min),
          seats: Number(c.seats),
          desc: c.description || '',
          isPersonalTraining: Boolean(c.is_personal_training),
          ptPlanId: c.pt_plan_id === null || c.pt_plan_id === undefined ? null : Number(c.pt_plan_id),
        })),
      )
    }
    if (!equipmentRes.error && equipmentRes.data && equipmentRes.data.length > 0) {
      setEquipment(
        equipmentRes.data.map(e => ({
          id: Number(e.id),
          name: e.name,
          cat: e.cat,
          desc: e.description || '',
          img: e.img || '',
          purpose: e.purpose || '',
          muscles: e.muscles || '',
          level: e.level || 'Beginner',
          underMaintenance: Boolean(e.under_maintenance),
          maintenanceNote: e.maintenance_note || '',
        })),
      )
    }
    if (!membersRes.error && membersRes.data) {
      setMembers(
        membersRes.data.map(m => ({
          id: Number(m.id),
          name: m.name,
          email: m.email,
          mobile: m.mobile || '',
          planName: m.plan_name || 'PREMIUM',
          feeDueDate: m.fee_due_date || '2027-01-15',
          feeAmount: Number(m.fee_amount || 2999),
          feeStatus: (m.fee_status as GymMember['feeStatus']) || 'Pending',
          lastVisitDate: m.last_visit_date || '',
          daysAbsent: Number(m.days_absent || 0),
          expiry: m.expiry || m.fee_due_date || '2027-01-15',
        })),
      )
    }
    if (!tbRes.error && tbRes.data) {
      setTrainerBookings(
        tbRes.data.map(b => ({
          id: Number(b.id),
          trainerId: Number(b.trainer_id),
          trainerName: b.trainer_name,
          memberName: b.member_name,
          memberEmail: b.member_email,
          preferredDate: b.preferred_date,
          preferredTime: b.preferred_time,
          notes: b.notes || '',
          bookedAt: b.booked_at,
          status: (b.status as TrainerBooking['status']) || 'Confirmed',
        })),
      )
    }
    if (!sbRes.error && sbRes.data) {
      setSessionBookings(
        sbRes.data.map(b => ({
          id: Number(b.id),
          classId: Number(b.class_id),
          className: b.class_name,
          trainerName: b.trainer_name,
          schedule: b.schedule,
          memberName: b.member_name,
          memberEmail: b.member_email,
          bookedAt: b.booked_at,
        })),
      )
    }
    if (!taRes.error && taRes.data) {
      setTrainerAttendance(
        taRes.data.map(r => ({
          trainerId: Number(r.trainer_id),
          trainerName: r.trainer_name,
          date: r.attendance_date,
          status: r.status as TrainerAttendanceStatus,
          markedAt: r.marked_at,
        })),
      )
    }
    if (!maRes.error && maRes.data) {
      setAttendance(
        maRes.data.map(r => ({
          date: r.check_in_date,
          time: r.check_in_time,
          activity: r.activity,
        })),
      )
    }
    if (!notifRes.error && notifRes.data) {
      setNotifications(
        notifRes.data.map(n => ({
          id: Number(n.id),
          title: n.title,
          message: n.message,
          time: n.time_label || 'Just now',
          read: Boolean(n.is_read),
          category: (n.category as NotificationItem['category']) || 'general',
          recipientName: n.recipient_name || undefined,
          recipientEmail: n.recipient_email || undefined,
        })),
      )
    }
    if (!dietRes.error && dietRes.data) {
      setDietPlans(
        dietRes.data.map(d => ({
          id: Number(d.id),
          name: d.name,
          goal: d.goal || 'Fitness',
          price: Number(d.price),
          durationDays: Number(d.duration_days || 30),
          calories: d.calories || '2000 kcal/day',
          desc: d.description || '',
          meals: Array.isArray(d.meals) ? d.meals : [],
        })),
      )
    }
    if (!dietPurchasesRes.error && dietPurchasesRes.data) {
      setDietPlanPurchases(
        dietPurchasesRes.data.map(p => ({
          id: Number(p.id),
          dietPlanId: p.diet_plan_id === null ? null : Number(p.diet_plan_id),
          dietPlanName: p.diet_plan_name,
          pricePaid: Number(p.price_paid || 0),
          memberName: p.member_name,
          memberEmail: p.member_email,
          purchasedAt: p.purchased_at,
          status: (p.status as DietPurchaseStatus) || 'Pending',
        })),
      )
    }
    if (!ptPlansRes.error && ptPlansRes.data) {
      setPtPlans(
        ptPlansRes.data.map(p => ({
          id: Number(p.id),
          name: p.name,
          trainerName: p.trainer_name,
          price: Number(p.price),
          durationDays: Number(p.duration_days || 30),
          sessionCount: Number(p.session_count || 12),
          sessionsEnabled: Number(p.sessions_enabled || 0),
          desc: p.description || '',
          features: Array.isArray(p.features) ? p.features : [],
        })),
      )
    }
    if (!ptPurchasesRes.error && ptPurchasesRes.data) {
      setPtPurchases(
        ptPurchasesRes.data.map(p => ({
          id: Number(p.id),
          ptPlanId: Number(p.pt_plan_id),
          ptPlanName: p.pt_plan_name,
          trainerName: p.trainer_name || '',
          pricePaid: Number(p.price_paid || 0),
          memberName: p.member_name,
          memberEmail: p.member_email,
          purchasedAt: p.purchased_at,
          sessionsUsed: Number(p.sessions_used || 0),
          status: (p.status as DietPurchaseStatus) || 'Pending',
        })),
      )
    }
  }

  // Initial hydrate + auto-refresh from Supabase Postgres
  useEffect(() => {
    fetchAllFromSupabase()
    const onFocus = () => {
      fetchAllFromSupabase()
    }
    window.addEventListener('focus', onFocus)
    const timer = window.setInterval(() => {
      fetchAllFromSupabase()
    }, 15000)
    return () => {
      window.removeEventListener('focus', onFocus)
      window.clearInterval(timer)
    }
  }, [])

  // Keep localStorage mirrored as instant offline cache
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
    localStorage.setItem(STORAGE_KEYS.classes, JSON.stringify(classes))
  }, [classes])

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.dietPlans, JSON.stringify(dietPlans))
  }, [dietPlans])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.dietPlanPurchases, JSON.stringify(dietPlanPurchases))
  }, [dietPlanPurchases])

  useEffect(() => {
    localStorage.setItem('ironvault_custom_diet_price', JSON.stringify(customDietPrice))
  }, [customDietPrice])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ptPlans, JSON.stringify(ptPlans))
  }, [ptPlans])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ptPurchases, JSON.stringify(ptPurchases))
  }, [ptPurchases])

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

    const dbMember = members.find(m => m.email.toLowerCase() === email)
    const memberUser: User = {
      name: existing?.name || dbMember?.name || emailInput.split('@')[0] || 'Member',
      email: existing?.email || dbMember?.email || emailInput.trim(),
      role: 'member',
      mobile: existing?.mobile || dbMember?.mobile || '',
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

    const today = new Date().toISOString().slice(0, 10)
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
          lastVisitDate: today,
          daysAbsent: 0,
          expiry: '2027-01-15',
        },
        ...prev,
      ]
    })

    if (supabase) {
      supabase
        .from('members')
        .upsert(
          {
            name: nextAccount.name,
            email: nextAccount.email,
            mobile: nextAccount.mobile || '',
            dob: nextAccount.dob || '',
            gender: nextAccount.gender || '',
            password: nextAccount.password,
            role: 'member',
            plan_id: 'premium',
            plan_name: 'PREMIUM',
            fee_due_date: '2027-01-15',
            fee_amount: 2999,
            fee_status: 'Pending',
            last_visit_date: today,
            days_absent: 0,
            expiry: '2027-01-15',
          },
          { onConflict: 'email' },
        )
        .then(({ error }) => syncError('signup member', error))
    }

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
    const nextUser = { ...user, ...patch, name: nextName }
    setUser(nextUser)

    if (supabase && !isOwner) {
      supabase
        .from('members')
        .update({
          name: nextUser.name,
          mobile: nextUser.mobile || '',
          dob: nextUser.dob || '',
          gender: nextUser.gender || '',
        })
        .eq('email', nextUser.email)
        .then(({ error }) => syncError('updateProfile', error))
    }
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
    const nextTrainer: Trainer = {
      id: trainers.reduce((max, t) => Math.max(max, t.id), 0) + 1,
      name: trainer.name.trim(),
      spec: trainer.spec.trim(),
      exp: trainer.exp,
      rating: trainer.rating,
      bio: trainer.bio.trim(),
      img:
        trainer.img.trim() ||
        'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400',
    }
    setTrainers(prev => [...prev, nextTrainer])

    if (supabase) {
      supabase
        .from('trainers')
        .insert({
          id: nextTrainer.id,
          name: nextTrainer.name,
          spec: nextTrainer.spec,
          exp: nextTrainer.exp,
          rating: nextTrainer.rating,
          bio: nextTrainer.bio,
          img: nextTrainer.img,
        })
        .then(({ error }) => syncError('addTrainer', error))
    }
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

    if (supabase) {
      const dbPatch: Record<string, unknown> = {}
      if (patch.name !== undefined) dbPatch.name = patch.name.trim()
      if (patch.spec !== undefined) dbPatch.spec = patch.spec.trim()
      if (patch.exp !== undefined) dbPatch.exp = patch.exp
      if (patch.rating !== undefined) dbPatch.rating = patch.rating
      if (patch.bio !== undefined) dbPatch.bio = patch.bio.trim()
      if (patch.img !== undefined) dbPatch.img = patch.img.trim()
      supabase
        .from('trainers')
        .update(dbPatch)
        .eq('id', id)
        .then(({ error }) => syncError('updateTrainer', error))
    }
    return { ok: true }
  }

  const deleteTrainer = (id: number): ActionResult => {
    const denied = requireOwner('trainer profiles')
    if (denied) return denied
    setTrainers(prev => prev.filter(t => t.id !== id))
    if (supabase) {
      supabase
        .from('trainers')
        .delete()
        .eq('id', id)
        .then(({ error }) => syncError('deleteTrainer', error))
    }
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
    const nextPlan: SubscriptionPlan = {
      id: slug,
      name,
      price: plan.price,
      desc: plan.desc.trim(),
      benefits: plan.benefits.map(b => b.trim()).filter(Boolean),
      popular: Boolean(plan.popular),
    }
    setPlans(prev => [...prev, nextPlan])

    if (supabase) {
      supabase
        .from('plans')
        .insert({
          id: nextPlan.id,
          name: nextPlan.name,
          price: nextPlan.price,
          description: nextPlan.desc,
          benefits: nextPlan.benefits,
          popular: nextPlan.popular,
        })
        .then(({ error }) => syncError('addPlan', error))
    }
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

    if (supabase) {
      const dbPatch: Record<string, unknown> = {}
      if (patch.name !== undefined) dbPatch.name = patch.name.trim().toUpperCase()
      if (patch.price !== undefined) dbPatch.price = patch.price
      if (patch.desc !== undefined) dbPatch.description = patch.desc.trim()
      if (patch.benefits !== undefined) dbPatch.benefits = patch.benefits.map(b => b.trim()).filter(Boolean)
      if (patch.popular !== undefined) dbPatch.popular = Boolean(patch.popular)
      supabase
        .from('plans')
        .update(dbPatch)
        .eq('id', id)
        .then(({ error }) => syncError('updatePlan', error))
    }
    return { ok: true }
  }

  const deletePlan = (id: string): ActionResult => {
    const denied = requireOwner('subscriptions')
    if (denied) return denied
    setPlans(prev => prev.filter(p => p.id !== id))
    if (supabase) {
      supabase
        .from('plans')
        .delete()
        .eq('id', id)
        .then(({ error }) => syncError('deletePlan', error))
    }
    return { ok: true }
  }

  const addClass = (cls: Omit<GymClass, 'id'>): ActionResult => {
    const denied = requireOwner('session timings and slots')
    if (denied) return denied
    if (!cls.name.trim() || !cls.trainer.trim() || !cls.date.trim() || !cls.time.trim()) {
      return { ok: false, error: 'Session name, trainer, day, and time are required.' }
    }
    if (!cls.seats || cls.seats < 1) {
      return { ok: false, error: 'Slots must be at least 1.' }
    }
    const tempId = Date.now()
    const nextClass: GymClass = {
      id: tempId,
      name: cls.name.trim(),
      trainer: cls.trainer.trim(),
      date: cls.date.trim(),
      time: cls.time.trim(),
      dur: Math.max(10, Number(cls.dur) || 45),
      seats: Math.max(1, Math.floor(Number(cls.seats) || 10)),
      desc: cls.desc.trim(),
    }
    setClasses(prev => [...prev, nextClass])

    if (supabase) {
      supabase
        .from('classes')
        .insert({
          name: nextClass.name,
          trainer_name: nextClass.trainer,
          day_label: nextClass.date,
          start_time: nextClass.time,
          duration_min: nextClass.dur,
          seats: nextClass.seats,
          description: nextClass.desc,
        })
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('addClass', error)
          if (data?.id) {
            setClasses(prev =>
              prev.map(c => (c.id === tempId ? { ...c, id: Number(data.id) } : c)),
            )
          }
        })
    }
    return { ok: true }
  }

  const updateClass = (id: number, patch: Partial<Omit<GymClass, 'id'>>): ActionResult => {
    const denied = requireOwner('session timings and slots')
    if (denied) return denied
    if (patch.name !== undefined && !patch.name.trim()) {
      return { ok: false, error: 'Session name cannot be empty.' }
    }
    if (patch.seats !== undefined && patch.seats < 1) {
      return { ok: false, error: 'Slots must be at least 1.' }
    }
    const target = classes.find(c => c.id === id)
    if (!target) return { ok: false, error: 'Session not found.' }

    const updated: GymClass = {
      ...target,
      ...patch,
      name: patch.name !== undefined ? patch.name.trim() : target.name,
      trainer: patch.trainer !== undefined ? patch.trainer.trim() : target.trainer,
      date: patch.date !== undefined ? patch.date.trim() : target.date,
      time: patch.time !== undefined ? patch.time.trim() : target.time,
      dur: patch.dur !== undefined ? Math.max(10, Number(patch.dur) || target.dur) : target.dur,
      seats:
        patch.seats !== undefined
          ? Math.max(1, Math.floor(Number(patch.seats) || target.seats))
          : target.seats,
      desc: patch.desc !== undefined ? patch.desc.trim() : target.desc,
    }
    setClasses(prev => prev.map(c => (c.id === id ? updated : c)))

    if (supabase) {
      supabase
        .from('classes')
        .update({
          name: updated.name,
          trainer_name: updated.trainer,
          day_label: updated.date,
          start_time: updated.time,
          duration_min: updated.dur,
          seats: updated.seats,
          description: updated.desc,
        })
        .eq('id', id)
        .then(({ error }) => syncError('updateClass', error))
    }
    return { ok: true }
  }

  const addClassSlots = (id: number, extraSlots: number): ActionResult => {
    const denied = requireOwner('session slots')
    if (denied) return denied
    const target = classes.find(c => c.id === id)
    if (!target) return { ok: false, error: 'Session not found.' }
    const add = Math.max(1, Math.floor(extraSlots))
    return updateClass(id, { seats: target.seats + add })
  }

  const deleteClass = (id: number): ActionResult => {
    const denied = requireOwner('sessions')
    if (denied) return denied
    setClasses(prev => prev.filter(c => c.id !== id))
    if (supabase) {
      supabase
        .from('classes')
        .delete()
        .eq('id', id)
        .then(({ error }) => syncError('deleteClass', error))
    }
    return { ok: true }
  }

  const addEquipment = (item: Omit<EquipmentItem, 'id'>): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    if (!item.name.trim() || !item.cat.trim()) {
      return { ok: false, error: 'Equipment name and category are required.' }
    }
    const nextItem: EquipmentItem = {
      id: equipment.reduce((max, e) => Math.max(max, e.id), 0) + 1,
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
    }
    setEquipment(prev => [...prev, nextItem])

    if (supabase) {
      supabase
        .from('equipment')
        .insert({
          id: nextItem.id,
          name: nextItem.name,
          cat: nextItem.cat,
          description: nextItem.desc,
          img: nextItem.img,
          purpose: nextItem.purpose,
          muscles: nextItem.muscles,
          level: nextItem.level,
          under_maintenance: nextItem.underMaintenance,
          maintenance_note: nextItem.maintenanceNote,
        })
        .then(({ error }) => syncError('addEquipment', error))
    }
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

    if (supabase) {
      const dbPatch: Record<string, unknown> = {}
      if (patch.name !== undefined) dbPatch.name = patch.name.trim()
      if (patch.cat !== undefined) dbPatch.cat = patch.cat.trim()
      if (patch.desc !== undefined) dbPatch.description = patch.desc.trim()
      if (patch.img !== undefined) dbPatch.img = patch.img.trim()
      if (patch.purpose !== undefined) dbPatch.purpose = patch.purpose.trim()
      if (patch.muscles !== undefined) dbPatch.muscles = patch.muscles.trim()
      if (patch.level !== undefined) dbPatch.level = patch.level.trim()
      if (patch.underMaintenance !== undefined) dbPatch.under_maintenance = Boolean(patch.underMaintenance)
      if (patch.maintenanceNote !== undefined) dbPatch.maintenance_note = patch.maintenanceNote.trim()
      supabase
        .from('equipment')
        .update(dbPatch)
        .eq('id', id)
        .then(({ error }) => syncError('updateEquipment', error))
    }
    return { ok: true }
  }

  const toggleEquipmentMaintenance = (id: number, note?: string): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    const target = equipment.find(e => e.id === id)
    if (!target) return { ok: false, error: 'Equipment not found.' }
    const nextFlag = !target.underMaintenance
    const nextNote = nextFlag ? (note !== undefined ? note.trim() : target.maintenanceNote || '') : ''

    setEquipment(prev =>
      prev.map(e =>
        e.id === id ? { ...e, underMaintenance: nextFlag, maintenanceNote: nextNote } : e,
      ),
    )

    if (supabase) {
      supabase
        .from('equipment')
        .update({ under_maintenance: nextFlag, maintenance_note: nextNote })
        .eq('id', id)
        .then(({ error }) => syncError('toggleEquipmentMaintenance', error))
    }
    return { ok: true }
  }

  const deleteEquipment = (id: number): ActionResult => {
    const denied = requireOwner('equipment')
    if (denied) return denied
    setEquipment(prev => prev.filter(e => e.id !== id))
    if (supabase) {
      supabase
        .from('equipment')
        .delete()
        .eq('id', id)
        .then(({ error }) => syncError('deleteEquipment', error))
    }
    return { ok: true }
  }

  const bookTrainer = (input: {
    trainerId: number
    preferredDate: string
    preferredTime: string
    notes?: string
  }): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to book a trainer.' }
    const trainer = trainers.find(t => t.id === input.trainerId)
    if (!trainer) return { ok: false, error: 'Trainer not found.' }
    if (!input.preferredDate || !input.preferredTime) {
      return { ok: false, error: 'Please choose a preferred date and time.' }
    }
    const bookedAt = new Date().toISOString().slice(0, 10)
    const nextBooking: TrainerBooking = {
      id: trainerBookings.reduce((max, b) => Math.max(max, b.id), 0) + 1,
      trainerId: trainer.id,
      trainerName: trainer.name,
      memberName: user.name,
      memberEmail: user.email,
      preferredDate: input.preferredDate,
      preferredTime: input.preferredTime,
      notes: input.notes?.trim() || '',
      bookedAt,
      status: 'Confirmed',
    }
    setTrainerBookings(prev => [nextBooking, ...prev])

    if (supabase) {
      const tempId = nextBooking.id
      supabase
        .from('trainer_bookings')
        .insert({
          trainer_id: nextBooking.trainerId,
          trainer_name: nextBooking.trainerName,
          member_name: nextBooking.memberName,
          member_email: nextBooking.memberEmail,
          preferred_date: nextBooking.preferredDate,
          preferred_time: nextBooking.preferredTime,
          notes: nextBooking.notes || '',
          booked_at: nextBooking.bookedAt,
          status: nextBooking.status,
        })
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('bookTrainer', error)
          if (data?.id) {
            setTrainerBookings(prev =>
              prev.map(b => (b.id === tempId ? { ...b, id: Number(data.id) } : b)),
            )
          }
        })
    }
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
    if (supabase) {
      supabase
        .from('trainer_bookings')
        .update({ status: 'Cancelled' })
        .eq('id', bookingId)
        .then(({ error }) => syncError('cancelTrainerBooking', error))
    }
    return { ok: true }
  }

  const removeTrainerBooking = (bookingId: number): ActionResult => {
    const denied = requireOwner('trainer bookings')
    if (denied) return denied
    setTrainerBookings(prev => prev.filter(b => b.id !== bookingId))
    if (supabase) {
      supabase
        .from('trainer_bookings')
        .delete()
        .eq('id', bookingId)
        .then(({ error }) => syncError('removeTrainerBooking', error))
    }
    return { ok: true }
  }

  const toggleClassBooking = (classId: number): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to book a session.' }
    const cls = classes.find(c => c.id === classId)
    if (!cls) return { ok: false, error: 'Class not found.' }

    if (cls.isPersonalTraining && !isOwner) {
      const hasAccess = ptPurchases.some(
        p =>
          p.status === 'Approved' &&
          p.memberEmail.toLowerCase() === user.email.toLowerCase() &&
          (cls.ptPlanId ? p.ptPlanId === cls.ptPlanId : true),
      )
      if (!hasAccess) {
        return {
          ok: false,
          error: 'This Personal Trainer session is locked. Purchase the Personal Trainer plan and wait for owner approval.',
        }
      }
    }

    const existing = sessionBookings.find(
      b => b.classId === classId && b.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    if (existing) {
      setSessionBookings(prev => prev.filter(b => b.id !== existing.id))
      if (supabase) {
        supabase
          .from('session_bookings')
          .delete()
          .eq('class_id', classId)
          .eq('member_email', user.email)
          .then(({ error }) => syncError('cancelSessionBooking', error))
      }
      return { ok: true }
    }

    const filledSeats = sessionBookings.filter(b => b.classId === classId).length
    if (filledSeats >= cls.seats) {
      return { ok: false, error: `All ${cls.seats} slots in ${cls.name} are full.` }
    }

    const bookedAt = new Date().toISOString().slice(0, 10)
    const tempId = Date.now()
    const nextBooking: SessionBooking = {
      id: tempId,
      classId: cls.id,
      className: cls.name,
      trainerName: cls.trainer,
      schedule: `${cls.date} ${cls.time}`,
      memberName: user.name,
      memberEmail: user.email,
      bookedAt,
    }
    setSessionBookings(prev => [...prev, nextBooking])

    if (supabase) {
      supabase
        .from('session_bookings')
        .upsert(
          {
            class_id: nextBooking.classId,
            class_name: nextBooking.className,
            trainer_name: nextBooking.trainerName,
            schedule: nextBooking.schedule,
            member_name: nextBooking.memberName,
            member_email: nextBooking.memberEmail,
            booked_at: nextBooking.bookedAt,
          },
          { onConflict: 'class_id,member_email' },
        )
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('bookSession', error)
          if (data?.id) {
            setSessionBookings(prev =>
              prev.map(b => (b.id === tempId ? { ...b, id: Number(data.id) } : b)),
            )
          }
        })
    }
    return { ok: true }
  }

  const removeSessionBooking = (bookingId: number): ActionResult => {
    const denied = requireOwner('session bookings')
    if (denied) return denied
    setSessionBookings(prev => prev.filter(b => b.id !== bookingId))
    if (supabase) {
      supabase
        .from('session_bookings')
        .delete()
        .eq('id', bookingId)
        .then(({ error }) => syncError('removeSessionBooking', error))
    }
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

    if (supabase && user) {
      supabase
        .from('member_attendance')
        .upsert(
          {
            member_email: user.email,
            check_in_date: date,
            check_in_time: time,
            activity,
          },
          { onConflict: 'member_email,check_in_date' },
        )
        .then(({ error }) => syncError('checkInToday', error))
    }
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

    if (supabase) {
      supabase
        .from('trainer_attendance')
        .upsert(
          {
            trainer_id: trainerId,
            trainer_name: trainer.name,
            attendance_date: date,
            status,
            marked_at: markedAt,
          },
          { onConflict: 'trainer_id,attendance_date' },
        )
        .then(({ error }) => syncError('markTrainerAttendance', error))
    }
    return { ok: true }
  }

  const markAllTrainersPresent = (date: string): ActionResult => {
    const denied = requireOwner('trainer attendance')
    if (denied) return denied
    if (!date) return { ok: false, error: 'Please select a valid date.' }
    const markedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const added: TrainerAttendanceRecord[] = trainers.map(t => ({
      trainerId: t.id,
      trainerName: t.name,
      date,
      status: 'Present',
      markedAt,
    }))
    setTrainerAttendance(prev => {
      const rest = prev.filter(r => r.date !== date)
      return [...added, ...rest]
    })

    if (supabase) {
      supabase
        .from('trainer_attendance')
        .upsert(
          added.map(r => ({
            trainer_id: r.trainerId,
            trainer_name: r.trainerName,
            attendance_date: r.date,
            status: r.status,
            marked_at: r.markedAt,
          })),
          { onConflict: 'trainer_id,attendance_date' },
        )
        .then(({ error }) => syncError('markAllTrainersPresent', error))
    }
    return { ok: true }
  }

  const markNotificationRead = (id: number) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
    if (supabase) {
      supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id)
        .then(({ error }) => syncError('markNotificationRead', error))
    }
  }

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    if (supabase) {
      supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('is_read', false)
        .then(({ error }) => syncError('markAllNotificationsRead', error))
    }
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
    let nextId = notifications.reduce((max, n) => Math.max(max, n.id), 0) + 1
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
    setNotifications(prev => [...added, ...prev])

    if (supabase) {
      supabase
        .from('notifications')
        .insert(
          added.map(n => ({
            title: n.title,
            message: n.message,
            time_label: n.time,
            is_read: false,
            category: n.category || 'fees',
            recipient_name: n.recipientName || null,
            recipient_email: n.recipientEmail || null,
          })),
        )
        .then(({ error }) => syncError('notifyPendingFees', error))
    }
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
    let nextId = notifications.reduce((max, n) => Math.max(max, n.id), 0) + 1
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
    setNotifications(prev => [...added, ...prev])

    if (supabase) {
      supabase
        .from('notifications')
        .insert(
          added.map(n => ({
            title: n.title,
            message: n.message,
            time_label: n.time,
            is_read: false,
            category: n.category || 'absence',
            recipient_name: n.recipientName || null,
            recipient_email: n.recipientEmail || null,
          })),
        )
        .then(({ error }) => syncError('notifyAbsentMembers', error))
    }
    return { ok: true, count: targets.length }
  }

  const notifyExpiringMembers = (
    memberEmail?: string,
    withinDays = 7,
  ): ActionResult & { count?: number } => {
    const denied = requireOwner('membership expiry alerts')
    if (denied) return denied
    const now = Date.now()
    const daysRemaining = (m: GymMember) => {
      const targetDate = m.expiry || m.feeDueDate
      if (!targetDate) return Infinity
      const ms = new Date(targetDate).getTime() - now
      return Math.ceil(ms / (1000 * 60 * 60 * 24))
    }
    const targets = memberEmail
      ? members.filter(m => m.email.toLowerCase() === memberEmail.toLowerCase())
      : members.filter(m => daysRemaining(m) <= withinDays)
    if (targets.length === 0) {
      return {
        ok: false,
        error: `No members have memberships expiring within ${withinDays} days.`,
      }
    }
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    let nextId = notifications.reduce((max, n) => Math.max(max, n.id), 0) + 1
    const added: NotificationItem[] = targets.map(m => {
      const left = daysRemaining(m)
      const expDate = m.expiry || m.feeDueDate || 'soon'
      const statusText =
        left < 0
          ? `expired ${Math.abs(left)} day${Math.abs(left) === 1 ? '' : 's'} ago`
          : left === 0
            ? 'expires today'
            : `expires in ${left} day${left === 1 ? '' : 's'}`
      return {
        id: nextId++,
        title: `Membership Expiry Alert — ${m.name}`,
        message: `Your ${m.planName} membership ${statusText} (on ${expDate}). Renew now to continue enjoying uninterrupted access at IRONVAULT.`,
        time: `Just now • ${nowTime}`,
        read: false,
        category: 'expiry',
        recipientName: m.name,
        recipientEmail: m.email,
      }
    })
    setNotifications(prev => [...added, ...prev])

    if (supabase) {
      supabase
        .from('notifications')
        .insert(
          added.map(n => ({
            title: n.title,
            message: n.message,
            time_label: n.time,
            is_read: false,
            category: 'expiry',
            recipient_name: n.recipientName || null,
            recipient_email: n.recipientEmail || null,
          })),
        )
        .then(({ error }) => syncError('notifyExpiringMembers', error))
    }
    return { ok: true, count: targets.length }
  }

  const addDietPlan = (plan: Omit<DietPlan, 'id'>): ActionResult => {
    const denied = requireOwner('diet plans')
    if (denied) return denied
    if (!plan.name.trim() || !plan.price || plan.price <= 0) {
      return { ok: false, error: 'Diet plan name and a positive price are required.' }
    }
    const tempId = Date.now()
    const nextPlan: DietPlan = {
      id: tempId,
      name: plan.name.trim(),
      goal: plan.goal.trim() || 'Fitness',
      price: Math.max(1, Math.round(Number(plan.price))),
      durationDays: Math.max(1, Math.round(Number(plan.durationDays) || 30)),
      calories: plan.calories.trim() || '2000 kcal/day',
      desc: plan.desc.trim(),
      meals: plan.meals.map(m => m.trim()).filter(Boolean),
    }
    setDietPlans(prev => [...prev, nextPlan])

    if (supabase) {
      supabase
        .from('diet_plans')
        .insert({
          name: nextPlan.name,
          goal: nextPlan.goal,
          price: nextPlan.price,
          duration_days: nextPlan.durationDays,
          calories: nextPlan.calories,
          description: nextPlan.desc,
          meals: nextPlan.meals,
        })
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('addDietPlan', error)
          if (data?.id) {
            setDietPlans(prev =>
              prev.map(d => (d.id === tempId ? { ...d, id: Number(data.id) } : d)),
            )
          }
        })
    }
    return { ok: true }
  }

  const updateDietPlan = (id: number, patch: Partial<Omit<DietPlan, 'id'>>): ActionResult => {
    const denied = requireOwner('diet plans')
    if (denied) return denied
    const target = dietPlans.find(d => d.id === id)
    if (!target) return { ok: false, error: 'Diet plan not found.' }
    if (patch.name !== undefined && !patch.name.trim()) {
      return { ok: false, error: 'Diet plan name cannot be empty.' }
    }
    if (patch.price !== undefined && patch.price <= 0) {
      return { ok: false, error: 'Price must be greater than 0.' }
    }
    const updated: DietPlan = {
      ...target,
      ...patch,
      name: patch.name !== undefined ? patch.name.trim() : target.name,
      goal: patch.goal !== undefined ? patch.goal.trim() : target.goal,
      price: patch.price !== undefined ? Math.max(1, Math.round(Number(patch.price))) : target.price,
      durationDays:
        patch.durationDays !== undefined
          ? Math.max(1, Math.round(Number(patch.durationDays) || target.durationDays))
          : target.durationDays,
      calories: patch.calories !== undefined ? patch.calories.trim() : target.calories,
      desc: patch.desc !== undefined ? patch.desc.trim() : target.desc,
      meals:
        patch.meals !== undefined
          ? patch.meals.map(m => m.trim()).filter(Boolean)
          : target.meals,
    }
    setDietPlans(prev => prev.map(d => (d.id === id ? updated : d)))

    if (supabase) {
      supabase
        .from('diet_plans')
        .update({
          name: updated.name,
          goal: updated.goal,
          price: updated.price,
          duration_days: updated.durationDays,
          calories: updated.calories,
          description: updated.desc,
          meals: updated.meals,
        })
        .eq('id', id)
        .then(({ error }) => syncError('updateDietPlan', error))
    }
    return { ok: true }
  }

  const deleteDietPlan = (id: number): ActionResult => {
    const denied = requireOwner('diet plans')
    if (denied) return denied
    setDietPlans(prev => prev.filter(d => d.id !== id))
    setDietPlanPurchases(prev => prev.filter(p => p.dietPlanId !== id))
    if (supabase) {
      supabase
        .from('diet_plans')
        .delete()
        .eq('id', id)
        .then(({ error }) => syncError('deleteDietPlan', error))
    }
    return { ok: true }
  }

  const getDietPlanStatus = (dietPlanId: number | null): DietPurchaseStatus | 'None' => {
    if (!user) return 'None'
    if (isOwner) return 'Approved'
    if (
      dietPlanId === null &&
      ptPurchases.some(
        p =>
          p.status === 'Approved' &&
          p.pricePaid > 0 &&
          p.memberEmail.toLowerCase() === user.email.toLowerCase(),
      )
    ) {
      return 'Approved'
    }
    const record = dietPlanPurchases.find(
      p =>
        (dietPlanId === null ? p.dietPlanId === null : p.dietPlanId === dietPlanId) &&
        p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    return record?.status || 'None'
  }

  const hasPurchasedDietPlan = (dietPlanId: number) => {
    return getDietPlanStatus(dietPlanId) === 'Approved'
  }

  const updateCustomDietPrice = (price: number): ActionResult => {
    const denied = requireOwner('custom diet plan price')
    if (denied) return denied
    if (!price || price <= 0) return { ok: false, error: 'Price must be greater than 0.' }
    setCustomDietPrice(Math.round(price))
    return { ok: true }
  }

  const purchaseDietPlan = (dietPlanId: number): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to request a diet plan.' }
    const plan = dietPlans.find(d => d.id === dietPlanId)
    if (!plan) return { ok: false, error: 'Diet plan not found.' }
    const existing = dietPlanPurchases.find(
      p =>
        p.dietPlanId === dietPlanId &&
        p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    if (existing && existing.status === 'Approved') {
      return { ok: true }
    }
    if (existing && existing.status === 'Pending') {
      return { ok: false, error: 'Your request is already pending owner approval.' }
    }

    const purchasedAt = new Date().toISOString().slice(0, 10)
    const tempId = Date.now()
    const nextPurchase: DietPlanPurchase = {
      id: tempId,
      dietPlanId: plan.id,
      dietPlanName: plan.name,
      pricePaid: plan.price,
      memberName: user.name,
      memberEmail: user.email,
      purchasedAt,
      status: 'Pending',
    }
    setDietPlanPurchases(prev => [
      nextPurchase,
      ...prev.filter(
        p =>
          !(
            p.dietPlanId === dietPlanId &&
            p.memberEmail.toLowerCase() === user.email.toLowerCase()
          ),
      ),
    ])

    if (supabase) {
      supabase
        .from('diet_plan_purchases')
        .upsert(
          {
            diet_plan_id: nextPurchase.dietPlanId,
            diet_plan_name: nextPurchase.dietPlanName,
            price_paid: nextPurchase.pricePaid,
            member_name: nextPurchase.memberName,
            member_email: nextPurchase.memberEmail,
            purchased_at: nextPurchase.purchasedAt,
            status: 'Pending',
          },
          { onConflict: 'diet_plan_id,member_email' },
        )
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('purchaseDietPlan', error)
          if (data?.id) {
            setDietPlanPurchases(prev =>
              prev.map(p => (p.id === tempId ? { ...p, id: Number(data.id) } : p)),
            )
          }
        })
    }
    return { ok: true }
  }

  const requestCustomDietPlan = (): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to request the custom diet plan.' }
    const existing = dietPlanPurchases.find(
      p => p.dietPlanId === null && p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    if (existing && existing.status === 'Approved') {
      return { ok: true }
    }
    if (existing && existing.status === 'Pending') {
      return { ok: false, error: 'Your custom diet plan request is already pending owner approval.' }
    }
    const purchasedAt = new Date().toISOString().slice(0, 10)
    const tempId = Date.now()
    const nextPurchase: DietPlanPurchase = {
      id: tempId,
      dietPlanId: null,
      dietPlanName: 'Custom Personalized Diet Plan',
      pricePaid: customDietPrice,
      memberName: user.name,
      memberEmail: user.email,
      purchasedAt,
      status: 'Pending',
    }
    setDietPlanPurchases(prev => [
      nextPurchase,
      ...prev.filter(
        p => !(p.dietPlanId === null && p.memberEmail.toLowerCase() === user.email.toLowerCase()),
      ),
    ])

    if (supabase) {
      supabase
        .from('diet_plan_purchases')
        .insert({
          diet_plan_id: null,
          diet_plan_name: nextPurchase.dietPlanName,
          price_paid: nextPurchase.pricePaid,
          member_name: nextPurchase.memberName,
          member_email: nextPurchase.memberEmail,
          purchased_at: nextPurchase.purchasedAt,
          status: 'Pending',
        })
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('requestCustomDietPlan', error)
          if (data?.id) {
            setDietPlanPurchases(prev =>
              prev.map(p => (p.id === tempId ? { ...p, id: Number(data.id) } : p)),
            )
          }
        })
    }
    return { ok: true }
  }

  const updateDietPurchaseStatus = (
    purchaseId: number,
    status: DietPurchaseStatus,
  ): ActionResult => {
    const denied = requireOwner('diet plan approvals')
    if (denied) return denied
    setDietPlanPurchases(prev =>
      prev.map(p => (p.id === purchaseId ? { ...p, status } : p)),
    )
    if (supabase) {
      supabase
        .from('diet_plan_purchases')
        .update({ status })
        .eq('id', purchaseId)
        .then(({ error }) => syncError('updateDietPurchaseStatus', error))
    }
    return { ok: true }
  }

  const getPtPlanStatus = (ptPlanId: number): DietPurchaseStatus | 'None' => {
    if (!user) return 'None'
    if (isOwner) return 'Approved'
    const record = ptPurchases.find(
      p => p.ptPlanId === ptPlanId && p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    return record?.status || 'None'
  }

  const getPtPurchaseForUser = (ptPlanId: number): PtPurchase | undefined => {
    if (!user) return undefined
    return ptPurchases.find(
      p => p.ptPlanId === ptPlanId && p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
  }

  const hasApprovedPtAccess = (ptPlanId?: number | null) => {
    if (!user) return false
    if (isOwner) return true
    return ptPurchases.some(
      p =>
        p.status === 'Approved' &&
        p.pricePaid > 0 &&
        p.memberEmail.toLowerCase() === user.email.toLowerCase() &&
        (ptPlanId ? p.ptPlanId === ptPlanId : true),
    )
  }

  const addPtPlan = (plan: Omit<PtPlan, 'id'>): ActionResult => {
    const denied = requireOwner('personal trainer plans')
    if (denied) return denied
    if (!plan.name.trim() || !plan.trainerName.trim() || !plan.price || plan.price <= 0) {
      return { ok: false, error: 'Plan name, trainer name, and positive price are required.' }
    }
    const tempId = Date.now()
    const nextPlan: PtPlan = {
      id: tempId,
      name: plan.name.trim(),
      trainerName: plan.trainerName.trim(),
      price: Math.max(1, Math.round(Number(plan.price))),
      durationDays: Math.max(1, Math.round(Number(plan.durationDays) || 30)),
      sessionCount: Math.max(1, Math.round(Number(plan.sessionCount) || 12)),
      desc: plan.desc.trim(),
      features: plan.features.map(f => f.trim()).filter(Boolean),
    }
    setPtPlans(prev => [...prev, nextPlan])

    if (supabase) {
      supabase
        .from('pt_plans')
        .insert({
          name: nextPlan.name,
          trainer_name: nextPlan.trainerName,
          price: nextPlan.price,
          duration_days: nextPlan.durationDays,
          session_count: nextPlan.sessionCount,
          description: nextPlan.desc,
          features: nextPlan.features,
        })
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('addPtPlan', error)
          if (data?.id) {
            setPtPlans(prev => prev.map(p => (p.id === tempId ? { ...p, id: Number(data.id) } : p)))
          }
        })
    }
    return { ok: true }
  }

  const updatePtPlan = (id: number, patch: Partial<Omit<PtPlan, 'id'>>): ActionResult => {
    const denied = requireOwner('personal trainer plans')
    if (denied) return denied
    const target = ptPlans.find(p => p.id === id)
    if (!target) return { ok: false, error: 'Personal trainer plan not found.' }
    const updated: PtPlan = {
      ...target,
      ...patch,
      name: patch.name !== undefined ? patch.name.trim() : target.name,
      trainerName: patch.trainerName !== undefined ? patch.trainerName.trim() : target.trainerName,
      price: patch.price !== undefined ? Math.max(1, Math.round(Number(patch.price))) : target.price,
      durationDays:
        patch.durationDays !== undefined
          ? Math.max(1, Math.round(Number(patch.durationDays) || target.durationDays))
          : target.durationDays,
      sessionCount:
        patch.sessionCount !== undefined
          ? Math.max(1, Math.round(Number(patch.sessionCount) || target.sessionCount))
          : target.sessionCount,
      desc: patch.desc !== undefined ? patch.desc.trim() : target.desc,
      features:
        patch.features !== undefined
          ? patch.features.map(f => f.trim()).filter(Boolean)
          : target.features,
    }
    setPtPlans(prev => prev.map(p => (p.id === id ? updated : p)))

    if (supabase) {
      supabase
        .from('pt_plans')
        .update({
          name: updated.name,
          trainer_name: updated.trainerName,
          price: updated.price,
          duration_days: updated.durationDays,
          session_count: updated.sessionCount,
          description: updated.desc,
          features: updated.features,
        })
        .eq('id', id)
        .then(({ error }) => syncError('updatePtPlan', error))
    }
    return { ok: true }
  }

  const deletePtPlan = (id: number): ActionResult => {
    const denied = requireOwner('personal trainer plans')
    if (denied) return denied
    setPtPlans(prev => prev.filter(p => p.id !== id))
    setPtPurchases(prev => prev.filter(p => p.ptPlanId !== id))
    if (supabase) {
      supabase
        .from('pt_plans')
        .delete()
        .eq('id', id)
        .then(({ error }) => syncError('deletePtPlan', error))
    }
    return { ok: true }
  }

  const requestPtPlan = (ptPlanId: number): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to purchase a Personal Trainer plan.' }
    const plan = ptPlans.find(p => p.id === ptPlanId)
    if (!plan) return { ok: false, error: 'Personal Trainer plan not found.' }
    const existing = ptPurchases.find(
      p => p.ptPlanId === ptPlanId && p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    if (existing && existing.status === 'Approved') return { ok: true }
    if (existing && existing.status === 'Pending') {
      return { ok: false, error: 'Your Personal Trainer request is already pending owner approval.' }
    }
    const purchasedAt = new Date().toISOString().slice(0, 10)
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const tempId = Date.now()
    const nextPurchase: PtPurchase = {
      id: tempId,
      ptPlanId: plan.id,
      ptPlanName: plan.name,
      trainerName: plan.trainerName,
      pricePaid: plan.price,
      memberName: user.name,
      memberEmail: user.email,
      purchasedAt,
      sessionsUsed: 0,
      status: 'Pending',
    }
    setPtPurchases(prev => [
      nextPurchase,
      ...prev.filter(
        p => !(p.ptPlanId === ptPlanId && p.memberEmail.toLowerCase() === user.email.toLowerCase()),
      ),
    ])

    // Auto-create a paired FREE Custom Diet Plan approval request if not already approved/pending
    const existingDiet = dietPlanPurchases.find(
      p => p.dietPlanId === null && p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    const tempDietId = tempId + 1
    const shouldCreateDietRequest = !existingDiet || existingDiet.status === 'Rejected'
    if (shouldCreateDietRequest) {
      const nextDietPurchase: DietPlanPurchase = {
        id: tempDietId,
        dietPlanId: null,
        dietPlanName: 'Custom Personalized Diet Plan (FREE with PT)',
        pricePaid: 0,
        memberName: user.name,
        memberEmail: user.email,
        purchasedAt,
        status: 'Pending',
      }
      setDietPlanPurchases(prev => [
        nextDietPurchase,
        ...prev.filter(
          p => !(p.dietPlanId === null && p.memberEmail.toLowerCase() === user.email.toLowerCase()),
        ),
      ])
    }

    // Notify the owner about both PT Membership + Free Custom Diet Plan approval
    const ownerNotif: NotificationItem = {
      id: tempId + 2,
      title: `Approval Needed: PT + Free Custom Diet — ${user.name}`,
      message: `${user.name} (${user.email}) purchased "${plan.name}" (₹${plan.price}). Please approve both their Personal Trainer membership and FREE Custom Diet Plan.`,
      time: `Just now • ${nowTime}`,
      read: false,
      category: 'general',
      recipientName: 'Gym Owner',
      recipientEmail: OWNER_EMAIL,
    }
    setNotifications(prev => [ownerNotif, ...prev])

    if (supabase) {
      supabase
        .from('pt_purchases')
        .upsert(
          {
            pt_plan_id: nextPurchase.ptPlanId,
            pt_plan_name: nextPurchase.ptPlanName,
            trainer_name: nextPurchase.trainerName,
            price_paid: nextPurchase.pricePaid,
            member_name: nextPurchase.memberName,
            member_email: nextPurchase.memberEmail,
            purchased_at: nextPurchase.purchasedAt,
            status: 'Pending',
          },
          { onConflict: 'pt_plan_id,member_email' },
        )
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('requestPtPlan', error)
          if (data?.id) {
            setPtPurchases(prev =>
              prev.map(p => (p.id === tempId ? { ...p, id: Number(data.id) } : p)),
            )
          }
        })

      if (shouldCreateDietRequest) {
        supabase
          .from('diet_plan_purchases')
          .insert({
            diet_plan_id: null,
            diet_plan_name: 'Custom Personalized Diet Plan (FREE with PT)',
            price_paid: 0,
            member_name: user.name,
            member_email: user.email,
            purchased_at: purchasedAt,
            status: 'Pending',
          })
          .select('id')
          .single()
          .then(({ data, error }) => {
            syncError('requestPtPlan paired diet', error)
            if (data?.id) {
              setDietPlanPurchases(prev =>
                prev.map(p => (p.id === tempDietId ? { ...p, id: Number(data.id) } : p)),
              )
            }
          })
      }

      supabase
        .from('notifications')
        .insert({
          title: ownerNotif.title,
          message: ownerNotif.message,
          time_label: ownerNotif.time,
          is_read: false,
          category: 'general',
          recipient_name: 'Gym Owner',
          recipient_email: OWNER_EMAIL,
        })
        .select('id')
        .single()
        .then(({ data, error }) => {
          syncError('requestPtPlan notification', error)
          if (data?.id) {
            setNotifications(prev =>
              prev.map(n => (n.id === ownerNotif.id ? { ...n, id: Number(data.id) } : n)),
            )
          }
        })
    }
    return { ok: true }
  }

  const updatePtPurchaseStatus = (
    purchaseId: number,
    status: DietPurchaseStatus,
  ): ActionResult => {
    const denied = requireOwner('personal trainer approvals')
    if (denied) return denied
    const target = ptPurchases.find(p => p.id === purchaseId)
    setPtPurchases(prev => prev.map(p => (p.id === purchaseId ? { ...p, status } : p)))
    if (supabase) {
      supabase
        .from('pt_purchases')
        .update({ status })
        .eq('id', purchaseId)
        .then(({ error }) => syncError('updatePtPurchaseStatus', error))
    }

    // Automatically sync paired Free Custom Diet Plan status when owner approves/locks PT
    if (target) {
      const memberEmailLower = target.memberEmail.toLowerCase()
      const pairedDiet = dietPlanPurchases.find(
        p =>
          p.dietPlanId === null &&
          p.pricePaid === 0 &&
          p.memberEmail.toLowerCase() === memberEmailLower,
      )
      if (pairedDiet) {
        setDietPlanPurchases(prev =>
          prev.map(p => (p.id === pairedDiet.id ? { ...p, status } : p)),
        )
        if (supabase) {
          supabase
            .from('diet_plan_purchases')
            .update({ status })
            .eq('id', pairedDiet.id)
            .then(({ error }) => syncError('sync paired diet status', error))
        }
      }
    }
    return { ok: true }
  }

  const enablePtSessions = async (
    ptPlanId: number,
    targetCount?: number,
  ): Promise<ActionResult & { count?: number }> => {
    const denied = requireOwner('personal trainer sessions')
    if (denied) return denied
    const plan = ptPlans.find(p => p.id === ptPlanId)
    if (!plan) return { ok: false, error: 'Personal Trainer plan not found.' }

    const desired = Math.max(
      0,
      Math.min(200, Math.floor(targetCount !== undefined ? targetCount : plan.sessionCount)),
    )

    const existing = classes
      .filter(c => c.isPersonalTraining && c.ptPlanId === ptPlanId)
      .sort((a, b) => a.id - b.id)

    if (desired === 0) {
      if (existing.length > 0) {
        const removeIds = existing.map(c => c.id)
        setClasses(prev => prev.filter(c => !removeIds.includes(c.id)))
        if (supabase) {
          const { error } = await supabase.from('classes').delete().in('id', removeIds)
          if (error) syncError('enablePtSessions disable delete', error)
        }
      }
    } else if (existing.length === 0) {
      const newRow = {
        name: `PT: ${plan.name}`,
        trainer_name: plan.trainerName,
        day_label: 'Flexible',
        start_time: '07:00',
        duration_min: 60,
        seats: desired,
        description: `Personal training package (${desired} sessions total) with ${plan.trainerName}.`,
        is_personal_training: true,
        pt_plan_id: plan.id,
      }

      if (supabase) {
        const { data, error } = await supabase
          .from('classes')
          .insert(newRow)
          .select('*')
          .single()
        if (error) {
          syncError('enablePtSessions insert', error)
          return { ok: false, error: `Could not enable PT session: ${error.message}` }
        }
        const inserted: GymClass = {
          id: Number(data.id),
          name: data.name,
          trainer: data.trainer_name,
          date: data.day_label,
          time: data.start_time,
          dur: Number(data.duration_min),
          seats: Number(data.seats),
          desc: data.description || '',
          isPersonalTraining: true,
          ptPlanId: plan.id,
        }
        setClasses(prev => [...prev, inserted])
      } else {
        setClasses(prev => [
          ...prev,
          {
            id: Date.now(),
            name: newRow.name,
            trainer: newRow.trainer_name,
            date: newRow.day_label,
            time: newRow.start_time,
            dur: newRow.duration_min,
            seats: newRow.seats,
            desc: newRow.description,
            isPersonalTraining: true,
            ptPlanId: plan.id,
          },
        ])
      }
    } else {
      const primary = existing[0]
      const extraIds = existing.slice(1).map(c => c.id)
      const nextName = `PT: ${plan.name}`
      const nextDesc = `Personal training package (${desired} sessions total) with ${plan.trainerName}.`
      setClasses(prev =>
        prev
          .filter(c => !extraIds.includes(c.id))
          .map(c =>
            c.id === primary.id
              ? { ...c, name: nextName, trainer: plan.trainerName, seats: desired, desc: nextDesc }
              : c,
          ),
      )
      if (supabase) {
        await supabase
          .from('classes')
          .update({
            name: nextName,
            trainer_name: plan.trainerName,
            seats: desired,
            description: nextDesc,
          })
          .eq('id', primary.id)
        if (extraIds.length > 0) {
          await supabase.from('classes').delete().in('id', extraIds)
        }
      }
    }

    setPtPlans(prev =>
      prev.map(p => (p.id === ptPlanId ? { ...p, sessionsEnabled: desired } : p)),
    )
    if (supabase) {
      const { error } = await supabase
        .from('pt_plans')
        .update({ sessions_enabled: desired })
        .eq('id', ptPlanId)
      if (error) syncError('enablePtSessions update plan', error)
    }

    return { ok: true, count: desired }
  }

  const bookPtSessionCount = (ptPlanId: number): ActionResult => {
    if (!user) return { ok: false, error: 'Please log in to book a PT session.' }
    const purchase = ptPurchases.find(
      p => p.ptPlanId === ptPlanId && p.memberEmail.toLowerCase() === user.email.toLowerCase(),
    )
    if (!purchase || purchase.status !== 'Approved' || purchase.pricePaid <= 0) {
      return {
        ok: false,
        error: 'PT sessions are exclusively for members who have paid for a Personal Trainer plan and received owner approval.',
      }
    }
    const plan = ptPlans.find(p => p.id === ptPlanId)
    const total = Math.max(plan?.sessionsEnabled || 0, plan?.sessionCount || 1)
    if (purchase.sessionsUsed >= total) {
      return { ok: false, error: `All ${total} sessions in this plan have been booked.` }
    }
    const nextUsed = purchase.sessionsUsed + 1
    setPtPurchases(prev =>
      prev.map(p => (p.id === purchase.id ? { ...p, sessionsUsed: nextUsed } : p)),
    )
    if (supabase) {
      supabase
        .from('pt_purchases')
        .update({ sessions_used: nextUsed })
        .eq('id', purchase.id)
        .then(({ error }) => syncError('bookPtSessionCount', error))
    }
    return { ok: true }
  }

  const adjustPtSessionsUsed = (purchaseId: number, delta: number): ActionResult => {
    const denied = requireOwner('personal trainer sessions')
    if (denied) return denied
    const purchase = ptPurchases.find(p => p.id === purchaseId)
    if (!purchase) return { ok: false, error: 'PT purchase not found.' }
    const plan = ptPlans.find(p => p.id === purchase.ptPlanId)
    const total = Math.max(plan?.sessionsEnabled || 0, plan?.sessionCount || 1)
    const nextUsed = Math.max(0, Math.min(total, purchase.sessionsUsed + delta))
    setPtPurchases(prev =>
      prev.map(p => (p.id === purchaseId ? { ...p, sessionsUsed: nextUsed } : p)),
    )
    if (supabase) {
      supabase
        .from('pt_purchases')
        .update({ sessions_used: nextUsed })
        .eq('id', purchaseId)
        .then(({ error }) => syncError('adjustPtSessionsUsed', error))
    }
    return { ok: true }
  }

  return (
    <GymContext.Provider
      value={{
        user,
        isOwner,
        dbConnected,
        trainers,
        plans,
        classes,
        equipment,
        trainerBookings,
        sessionBookings,
        bookedClassIds,
        members,
        attendance,
        trainerAttendance,
        notifications,
        dietPlans,
        dietPlanPurchases,
        ptPlans,
        ptPurchases,
        customDietPrice,
        refreshData: fetchAllFromSupabase,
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
        addClass,
        updateClass,
        addClassSlots,
        deleteClass,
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
        notifyExpiringMembers,
        addDietPlan,
        updateDietPlan,
        deleteDietPlan,
        purchaseDietPlan,
        requestCustomDietPlan,
        updateCustomDietPrice,
        updateDietPurchaseStatus,
        getDietPlanStatus,
        hasPurchasedDietPlan,
        addPtPlan,
        updatePtPlan,
        deletePtPlan,
        requestPtPlan,
        updatePtPurchaseStatus,
        getPtPlanStatus,
        getPtPurchaseForUser,
        hasApprovedPtAccess,
        enablePtSessions,
        bookPtSessionCount,
        adjustPtSessionsUsed,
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
