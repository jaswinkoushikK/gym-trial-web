import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Crown,
  Dumbbell,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  User as UserIcon,
  UserX,
  Users,
  Utensils,
  Wrench,
  X,
} from 'lucide-react'
import { useGym } from '../context/GymContext'
import DietCustomizer from '../components/DietCustomizer'
import { buildWhatsAppUrl, openWhatsApp } from '../lib/whatsapp'
import type {
  DietPlan,
  EquipmentItem,
  GymClass,
  PtPlan,
  SubscriptionPlan,
  Trainer,
  TrainerAttendanceStatus,
} from '../context/GymContext'

type SectionId =
  | 'overview'
  | 'profile'
  | 'membership'
  | 'bookings'
  | 'trainers'
  | 'pt'
  | 'subscriptions'
  | 'equipment'
  | 'sessions'
  | 'diet'
  | 'attendance'
  | 'payments'
  | 'notifications'

const NAV_ITEMS: {
  id: SectionId
  label: string
  icon: typeof LayoutDashboard
  ownerBadge?: boolean
  memberOnly?: boolean
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: UserIcon },
  { id: 'membership', label: 'Membership', icon: ShieldCheck, memberOnly: true },
  { id: 'bookings', label: 'Bookings', icon: ClipboardList },
  { id: 'trainers', label: 'Trainers', icon: Users, ownerBadge: true },
  { id: 'pt', label: 'Personal Trainer', icon: ShieldCheck },
  { id: 'subscriptions', label: 'Subscriptions', icon: Crown, ownerBadge: true },
  { id: 'equipment', label: 'Equipment', icon: Wrench, ownerBadge: true },
  { id: 'sessions', label: 'Sessions', icon: Dumbbell },
  { id: 'diet', label: 'Diet Plan', icon: Utensils },
  { id: 'attendance', label: 'Attendance', icon: Calendar },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]

const VALID_SECTIONS = new Set<SectionId>(NAV_ITEMS.map(item => item.id))

const emptyTrainerForm = {
  name: '',
  spec: 'Strength Training',
  exp: '5',
  rating: '4.8',
  bio: '',
  img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400',
}

const emptyPtForm = {
  name: '',
  trainerName: '',
  price: '',
  durationDays: '30',
  sessionCount: '12',
  desc: '',
  features: '',
}

const emptyDietForm = {
  name: '',
  goal: 'Fat Loss',
  price: '',
  durationDays: '30',
  calories: '2000 kcal/day',
  desc: '',
  meals: '',
}

const emptyPlanForm = {
  name: '',
  price: '',
  desc: '',
  benefits: '',
  popular: false,
}

const emptyClassForm = {
  name: '',
  trainer: '',
  date: 'Mon',
  time: '07:00',
  dur: '45',
  seats: '15',
  desc: '',
}

const emptyEquipmentForm = {
  name: '',
  cat: 'Strength',
  level: 'Beginner',
  purpose: '',
  muscles: '',
  desc: '',
  img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400',
  underMaintenance: false,
  maintenanceNote: '',
}

export default function Dashboard() {
  const {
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
    refreshData,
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
  } = useGym()

  const nav = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const paramTab = searchParams.get('tab') as SectionId | null
  const requestedTab: SectionId = paramTab && VALID_SECTIONS.has(paramTab) ? paramTab : 'overview'
  const active: SectionId = isOwner && requestedTab === 'membership' ? 'overview' : requestedTab

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [bookingFilter, setBookingFilter] = useState<'all' | 'trainers' | 'sessions'>('all')
  const [bookingSearch, setBookingSearch] = useState('')

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    dob: user?.dob || '',
    gender: user?.gender || '',
  })
  const [nowMs] = useState(() => Date.now())
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().slice(0, 10))

  const [editingTrainerId, setEditingTrainerId] = useState<number | 'new' | null>(null)
  const [trainerForm, setTrainerForm] = useState(emptyTrainerForm)

  const [editingPlanId, setEditingPlanId] = useState<string | 'new' | null>(null)
  const [planForm, setPlanForm] = useState(emptyPlanForm)

  const [editingEquipmentId, setEditingEquipmentId] = useState<number | 'new' | null>(null)
  const [equipmentForm, setEquipmentForm] = useState(emptyEquipmentForm)

  const [editingClassId, setEditingClassId] = useState<number | 'new' | null>(null)
  const [classForm, setClassForm] = useState(emptyClassForm)

  const [editingDietId, setEditingDietId] = useState<number | 'new' | null>(null)
  const [dietForm, setDietForm] = useState(emptyDietForm)

  const [editingPtId, setEditingPtId] = useState<number | 'new' | null>(null)
  const [ptForm, setPtForm] = useState(emptyPtForm)
  const [ptEnableDrafts, setPtEnableDrafts] = useState<Record<number, string>>({})
  const [ptSyncingId, setPtSyncingId] = useState<number | null>(null)

  useEffect(() => {
    if (!user) {
      nav('/login', { replace: true })
    }
  }, [user, nav])

  if (!user) return null

  const selectTab = (id: SectionId) => {
    setFeedback(null)
    if (
      id === 'bookings' ||
      id === 'overview' ||
      id === 'attendance' ||
      id === 'notifications' ||
      id === 'diet' ||
      id === 'pt' ||
      id === 'sessions'
    ) {
      refreshData()
    }
    if (id === 'profile') {
      setProfileForm({
        name: user.name || '',
        mobile: user.mobile || '',
        dob: user.dob || '',
        gender: user.gender || '',
      })
    }
    setSearchParams({ tab: id })
  }

  const showMessage = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text })
  }

  const currentPlan =
    plans.find(p => p.id === user.planId) || plans.find(p => p.popular) || plans[0]

  const daysLeft = (() => {
    if (!user.expiry) return 0
    const diff = new Date(user.expiry).getTime() - nowMs
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  })()

  const visibleNotifications = isOwner
    ? notifications
    : notifications.filter(
        n => !n.recipientEmail || n.recipientEmail.toLowerCase() === user.email.toLowerCase(),
      )
  const unreadCount = visibleNotifications.filter(n => !n.read).length
  const bookedClasses = classes.filter(c => bookedClassIds.includes(c.id))
  const maintenanceCount = equipment.filter(e => e.underMaintenance).length
  const pendingFeeMembers = members.filter(
    m => m.feeStatus === 'Pending' || m.feeStatus === 'Overdue',
  )
  const absentMembers = members.filter(m => m.daysAbsent >= 2)
  const getMemberDaysToExpiry = (expiryDate?: string) => {
    if (!expiryDate) return Infinity
    return Math.ceil((new Date(expiryDate).getTime() - nowMs) / (1000 * 60 * 60 * 24))
  }
  const expiringMembers = members.filter(m => getMemberDaysToExpiry(m.expiry || m.feeDueDate) <= 7)

  const getMemberPhone = (email?: string) => {
    if (!email) return ''
    return members.find(m => m.email.toLowerCase() === email.toLowerCase())?.mobile || ''
  }

  const handleNotifyExpiry = (memberEmail?: string, memberName?: string) => {
    const res = notifyExpiringMembers(memberEmail)
    if (res.ok) {
      if (memberEmail) {
        const m = members.find(mem => mem.email.toLowerCase() === memberEmail.toLowerCase())
        const expDate = m?.expiry || m?.feeDueDate || 'soon'
        const left = getMemberDaysToExpiry(expDate)
        const statusText =
          left < 0
            ? `expired ${Math.abs(left)} day${Math.abs(left) === 1 ? '' : 's'} ago`
            : left === 0
              ? 'expires today'
              : `expires in ${left} day${left === 1 ? '' : 's'}`
        const opened = openWhatsApp(
          m?.mobile,
          `Hi ${m?.name || memberName || 'Member'}, your ${m?.planName || ''} IRONVAULT membership ${statusText} (on ${expDate}). Renew now to continue uninterrupted access!`,
        )
        showMessage(
          'ok',
          opened
            ? `Membership expiry alert saved & opened WhatsApp for ${memberName}.`
            : `Membership expiry alert saved for ${memberName} (no valid WhatsApp number on file).`,
        )
      } else {
        showMessage(
          'ok',
          `Sent membership expiry alerts to ${res.count} member${res.count === 1 ? '' : 's'}. Open Notifications tab to send each on WhatsApp.`,
        )
      }
    } else {
      showMessage('err', res.error || 'Could not send expiry alerts.')
    }
  }

  const handleNotifyFees = (memberEmail?: string, memberName?: string) => {
    const res = notifyPendingFees(memberEmail)
    if (res.ok) {
      if (memberEmail) {
        const m = members.find(mem => mem.email.toLowerCase() === memberEmail.toLowerCase())
        const opened = openWhatsApp(
          m?.mobile,
          `Hi ${m?.name || memberName || 'Member'}, this is a friendly reminder from IRONVAULT Fitness: your ${m?.planName || ''} membership fee of ₹${m?.feeAmount || ''} is ${(m?.feeStatus || 'pending').toLowerCase()} (due ${m?.feeDueDate || ''}). Please complete payment to avoid interruption.`,
        )
        showMessage(
          'ok',
          opened
            ? `Fee reminder saved & opened WhatsApp for ${memberName}.`
            : `Fee reminder saved for ${memberName} (no valid WhatsApp number on file).`,
        )
      } else {
        showMessage(
          'ok',
          `Sent fee reminder alerts to ${res.count} member${res.count === 1 ? '' : 's'}. Open Notifications tab to send each on WhatsApp.`,
        )
      }
    } else {
      showMessage('err', res.error || 'Could not send fee notifications.')
    }
  }

  const handleNotifyAbsent = (memberEmail?: string, memberName?: string) => {
    const res = notifyAbsentMembers(memberEmail)
    if (res.ok) {
      if (memberEmail) {
        const m = members.find(mem => mem.email.toLowerCase() === memberEmail.toLowerCase())
        const opened = openWhatsApp(
          m?.mobile,
          `Hi ${m?.name || memberName || 'Member'}, we missed you at IRONVAULT Fitness! You have been absent for ${m?.daysAbsent ?? 2} day(s) (last visit: ${m?.lastVisitDate || 'recent'}). Let us know if you need help getting back on track!`,
        )
        showMessage(
          'ok',
          opened
            ? `Absence alert saved & opened WhatsApp for ${memberName}.`
            : `Absence alert saved for ${memberName} (no valid WhatsApp number on file).`,
        )
      } else {
        showMessage(
          'ok',
          `Sent absence alerts to ${res.count} member${res.count === 1 ? '' : 's'}. Open Notifications tab to send each on WhatsApp.`,
        )
      }
    } else {
      showMessage('err', res.error || 'Could not send absence notifications.')
    }
  }

  const visibleTrainerBookings = (isOwner
    ? trainerBookings
    : trainerBookings.filter(b => b.memberEmail.toLowerCase() === user.email.toLowerCase())
  ).filter(b => {
    const q = bookingSearch.trim().toLowerCase()
    if (!q) return true
    return (
      b.memberName.toLowerCase().includes(q) ||
      b.memberEmail.toLowerCase().includes(q) ||
      b.trainerName.toLowerCase().includes(q)
    )
  })

  const visibleSessionBookings = (isOwner
    ? sessionBookings
    : sessionBookings.filter(b => b.memberEmail.toLowerCase() === user.email.toLowerCase())
  ).filter(b => {
    const q = bookingSearch.trim().toLowerCase()
    if (!q) return true
    return (
      b.memberName.toLowerCase().includes(q) ||
      b.memberEmail.toLowerCase().includes(q) ||
      b.className.toLowerCase().includes(q) ||
      b.trainerName.toLowerCase().includes(q)
    )
  })

  const totalBookingsBadge = isOwner
    ? trainerBookings.length + sessionBookings.length
    : visibleTrainerBookings.length + visibleSessionBookings.length

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault()
    const res = updateProfile(profileForm)
    if (res.ok) showMessage('ok', 'Profile updated successfully.')
    else showMessage('err', res.error || 'Could not update profile.')
  }

  const openNewTrainer = () => {
    setTrainerForm(emptyTrainerForm)
    setEditingTrainerId('new')
    setFeedback(null)
  }

  const openEditTrainer = (t: Trainer) => {
    setTrainerForm({
      name: t.name,
      spec: t.spec,
      exp: String(t.exp),
      rating: String(t.rating),
      bio: t.bio,
      img: t.img,
    })
    setEditingTrainerId(t.id)
    setFeedback(null)
  }

  const handleTrainerSubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = {
      name: trainerForm.name,
      spec: trainerForm.spec,
      exp: Math.max(0, Number(trainerForm.exp) || 0),
      rating: Math.min(5, Math.max(1, Number(trainerForm.rating) || 4.5)),
      bio: trainerForm.bio,
      img: trainerForm.img,
    }
    const res =
      editingTrainerId === 'new'
        ? addTrainer(payload)
        : editingTrainerId !== null
          ? updateTrainer(editingTrainerId, payload)
          : { ok: false, error: 'Nothing selected to save.' }

    if (res.ok) {
      showMessage('ok', editingTrainerId === 'new' ? 'Trainer added.' : 'Trainer profile updated.')
      setEditingTrainerId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleDeleteTrainer = (t: Trainer) => {
    const res = deleteTrainer(t.id)
    if (res.ok) {
      showMessage('ok', `Removed trainer ${t.name}.`)
      if (editingTrainerId === t.id) setEditingTrainerId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const openNewPlan = () => {
    setPlanForm(emptyPlanForm)
    setEditingPlanId('new')
    setFeedback(null)
  }

  const openEditPlan = (p: SubscriptionPlan) => {
    setPlanForm({
      name: p.name,
      price: String(p.price),
      desc: p.desc,
      benefits: p.benefits.join('\n'),
      popular: Boolean(p.popular),
    })
    setEditingPlanId(p.id)
    setFeedback(null)
  }

  const handlePlanSubmit = (e: FormEvent) => {
    e.preventDefault()
    const benefits = planForm.benefits
      .split('\n')
      .map(b => b.trim())
      .filter(Boolean)
    const price = Number(planForm.price)
    const res =
      editingPlanId === 'new'
        ? addPlan({
            id: planForm.name,
            name: planForm.name,
            price,
            desc: planForm.desc,
            benefits,
            popular: planForm.popular,
          })
        : editingPlanId !== null
          ? updatePlan(editingPlanId, {
              name: planForm.name,
              price,
              desc: planForm.desc,
              benefits,
              popular: planForm.popular,
            })
          : { ok: false, error: 'Nothing selected to save.' }

    if (res.ok) {
      showMessage('ok', editingPlanId === 'new' ? 'Subscription plan added.' : 'Subscription plan updated.')
      setEditingPlanId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleDeletePlan = (p: SubscriptionPlan) => {
    const res = deletePlan(p.id)
    if (res.ok) {
      showMessage('ok', `Deleted ${p.name} subscription plan.`)
      if (editingPlanId === p.id) setEditingPlanId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const openNewEquipment = () => {
    setEquipmentForm(emptyEquipmentForm)
    setEditingEquipmentId('new')
    setFeedback(null)
  }

  const openEditEquipment = (item: EquipmentItem) => {
    setEquipmentForm({
      name: item.name,
      cat: item.cat,
      level: item.level,
      purpose: item.purpose,
      muscles: item.muscles,
      desc: item.desc,
      img: item.img,
      underMaintenance: Boolean(item.underMaintenance),
      maintenanceNote: item.maintenanceNote || '',
    })
    setEditingEquipmentId(item.id)
    setFeedback(null)
  }

  const handleToggleMaintenance = (item: EquipmentItem) => {
    const res = toggleEquipmentMaintenance(item.id)
    if (res.ok) {
      showMessage(
        'ok',
        item.underMaintenance
          ? `${item.name} is now marked Available on the website.`
          : `${item.name} is now displayed as Under Maintenance on the website.`,
      )
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleEquipmentSubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = { ...equipmentForm }
    const res =
      editingEquipmentId === 'new'
        ? addEquipment(payload)
        : editingEquipmentId !== null
          ? updateEquipment(editingEquipmentId, payload)
          : { ok: false, error: 'Nothing selected to save.' }

    if (res.ok) {
      showMessage('ok', editingEquipmentId === 'new' ? 'Equipment added.' : 'Equipment updated.')
      setEditingEquipmentId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleDeleteEquipment = (item: EquipmentItem) => {
    const res = deleteEquipment(item.id)
    if (res.ok) {
      showMessage('ok', `Removed ${item.name}.`)
      if (editingEquipmentId === item.id) setEditingEquipmentId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const openNewClass = () => {
    setClassForm({
      ...emptyClassForm,
      trainer: trainers[0]?.name || '',
    })
    setEditingClassId('new')
    setFeedback(null)
  }

  const openEditClass = (cls: GymClass) => {
    setClassForm({
      name: cls.name,
      trainer: cls.trainer,
      date: cls.date,
      time: cls.time,
      dur: String(cls.dur),
      seats: String(cls.seats),
      desc: cls.desc,
    })
    setEditingClassId(cls.id)
    setFeedback(null)
  }

  const handleClassSubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = {
      name: classForm.name,
      trainer: classForm.trainer,
      date: classForm.date,
      time: classForm.time,
      dur: Math.max(10, Number(classForm.dur) || 45),
      seats: Math.max(1, Math.floor(Number(classForm.seats) || 10)),
      desc: classForm.desc,
    }
    const res =
      editingClassId === 'new'
        ? addClass(payload)
        : editingClassId !== null
          ? updateClass(editingClassId, payload)
          : { ok: false, error: 'Nothing selected to save.' }

    if (res.ok) {
      showMessage(
        'ok',
        editingClassId === 'new'
          ? `Added session "${payload.name}" with ${payload.seats} slots.`
          : `Updated session "${payload.name}" (${payload.date} ${payload.time}, ${payload.seats} slots).`,
      )
      setEditingClassId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleAddSlots = (cls: GymClass, extra: number) => {
    const res = addClassSlots(cls.id, extra)
    if (res.ok) {
      showMessage('ok', `Added ${extra} slot${extra === 1 ? '' : 's'} to ${cls.name} (now ${cls.seats + extra} total slots).`)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleDeleteClass = (cls: GymClass) => {
    const res = deleteClass(cls.id)
    if (res.ok) {
      showMessage('ok', `Deleted session "${cls.name}".`)
      if (editingClassId === cls.id) setEditingClassId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const openNewDiet = () => {
    setDietForm(emptyDietForm)
    setEditingDietId('new')
    setFeedback(null)
  }

  const openEditDiet = (plan: DietPlan) => {
    setDietForm({
      name: plan.name,
      goal: plan.goal,
      price: String(plan.price),
      durationDays: String(plan.durationDays),
      calories: plan.calories,
      desc: plan.desc,
      meals: plan.meals.join('\n'),
    })
    setEditingDietId(plan.id)
    setFeedback(null)
  }

  const handleDietSubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = {
      name: dietForm.name,
      goal: dietForm.goal,
      price: Number(dietForm.price),
      durationDays: Math.max(1, Number(dietForm.durationDays) || 30),
      calories: dietForm.calories,
      desc: dietForm.desc,
      meals: dietForm.meals
        .split('\n')
        .map(m => m.trim())
        .filter(Boolean),
    }
    const res =
      editingDietId === 'new'
        ? addDietPlan(payload)
        : editingDietId !== null
          ? updateDietPlan(editingDietId, payload)
          : { ok: false, error: 'Nothing selected to save.' }

    if (res.ok) {
      showMessage(
        'ok',
        editingDietId === 'new'
          ? `Added diet plan "${payload.name}".`
          : `Updated diet plan "${payload.name}".`,
      )
      setEditingDietId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleDeleteDiet = (plan: DietPlan) => {
    const res = deleteDietPlan(plan.id)
    if (res.ok) {
      showMessage('ok', `Deleted diet plan "${plan.name}".`)
      if (editingDietId === plan.id) setEditingDietId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const openNewPt = () => {
    setPtForm({
      ...emptyPtForm,
      trainerName: trainers[0]?.name || '',
    })
    setEditingPtId('new')
    setFeedback(null)
  }

  const openEditPt = (plan: PtPlan) => {
    setPtForm({
      name: plan.name,
      trainerName: plan.trainerName,
      price: String(plan.price),
      durationDays: String(plan.durationDays),
      sessionCount: String(plan.sessionCount),
      desc: plan.desc,
      features: plan.features.join('\n'),
    })
    setEditingPtId(plan.id)
    setFeedback(null)
  }

  const handlePtSubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = {
      name: ptForm.name,
      trainerName: ptForm.trainerName,
      price: Number(ptForm.price),
      durationDays: Math.max(1, Number(ptForm.durationDays) || 30),
      sessionCount: Math.max(1, Number(ptForm.sessionCount) || 12),
      desc: ptForm.desc,
      features: ptForm.features
        .split('\n')
        .map(f => f.trim())
        .filter(Boolean),
    }
    const res =
      editingPtId === 'new'
        ? addPtPlan(payload)
        : editingPtId !== null
          ? updatePtPlan(editingPtId, payload)
          : { ok: false, error: 'Nothing selected to save.' }

    if (res.ok) {
      showMessage(
        'ok',
        editingPtId === 'new'
          ? `Added Personal Trainer plan "${payload.name}".`
          : `Updated Personal Trainer plan "${payload.name}".`,
      )
      setEditingPtId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleDeletePt = (plan: PtPlan) => {
    const res = deletePtPlan(plan.id)
    if (res.ok) {
      showMessage('ok', `Deleted Personal Trainer plan "${plan.name}".`)
      if (editingPtId === plan.id) setEditingPtId(null)
    } else {
      showMessage('err', res.error || 'Action denied.')
    }
  }

  const handleRequestPt = (plan: PtPlan) => {
    const res = requestPtPlan(plan.id)
    if (res.ok) {
      showMessage(
        'ok',
        `Request sent for "${plan.name}" + FREE Custom Diet Plan! Owner has been notified to approve both. Once approved, you can book your PT sessions and create your own diet plan.`,
      )
    } else {
      showMessage('err', res.error || 'Could not request Personal Trainer plan.')
    }
  }

  const handleEnablePtSessions = async (plan: PtPlan, count: number) => {
    setPtSyncingId(plan.id)
    const res = await enablePtSessions(plan.id, count)
    setPtSyncingId(null)
    if (res.ok) {
      showMessage(
        'ok',
        res.count === 0
          ? `Disabled PT session for "${plan.name}".`
          : `Enabled 1 whole PT session (${res.count} total sessions) for "${plan.name}" in the Sessions section.`,
      )
    } else {
      showMessage('err', res.error || 'Could not enable PT session.')
    }
  }

  const handleBuyDietPlan = (plan: DietPlan) => {
    const res = purchaseDietPlan(plan.id)
    if (res.ok) {
      showMessage(
        'ok',
        `Request sent for "${plan.name}". It will unlock once approved by the gym owner.`,
      )
    } else {
      showMessage('err', res.error || 'Could not request diet plan.')
    }
  }

  const handleRequestCustomDiet = () => {
    const res = requestCustomDietPlan()
    if (res.ok) {
      showMessage(
        'ok',
        'Custom Diet Plan request sent! It will unlock once approved by the gym owner.',
      )
    } else {
      showMessage('err', res.error || 'Could not request custom diet plan.')
    }
  }

  const handleMarkTrainer = (trainerId: number, trainerName: string, status: TrainerAttendanceStatus) => {
    const res = markTrainerAttendance(trainerId, attendanceDate, status)
    if (res.ok) showMessage('ok', `Marked ${trainerName} as ${status} for ${attendanceDate}.`)
    else showMessage('err', res.error || 'Could not mark trainer attendance.')
  }

  const handleMarkAllTrainersPresent = () => {
    const res = markAllTrainersPresent(attendanceDate)
    if (res.ok) showMessage('ok', `Marked all trainers as Present for ${attendanceDate}.`)
    else showMessage('err', res.error || 'Could not mark trainer attendance.')
  }

  const handleCheckIn = () => {
    const res = checkInToday()
    if (res.ok) showMessage('ok', 'Checked in for today!')
    else showMessage('err', res.error || 'Already checked in.')
  }

  const handleLogout = () => {
    logout()
    nav('/')
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-6">
      <aside className="w-full md:w-64 shrink-0 bg-white/5 rounded-xl p-4 border border-white/10 h-fit">
        <div className="mb-4 pb-4 border-b border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-semibold truncate">{user.name}</div>
              <div className="text-xs text-gray-400 truncate">{user.email}</div>
            </div>
            <span
              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold shrink-0 ${
                isOwner ? 'bg-yellow-500 text-black' : 'bg-white/10 text-gray-300'
              }`}
            >
              {isOwner ? 'Owner' : 'Member'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <span
              className={`w-2 h-2 rounded-full ${dbConnected ? 'bg-green-400' : 'bg-gray-500'}`}
            />
            <span>{dbConnected ? 'Supabase DB Connected' : 'Local Cache Mode'}</span>
          </div>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
          {NAV_ITEMS.filter(item => !(isOwner && item.memberOnly)).map(({ id, label, icon: Icon, ownerBadge }) => {
            const isActive = active === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                className={`flex items-center justify-between gap-2 py-2 px-3 rounded text-sm whitespace-nowrap transition-colors text-left ${
                  isActive
                    ? 'bg-yellow-500 text-black font-semibold'
                    : 'text-gray-200 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {id === 'notifications' && unreadCount > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isActive ? 'bg-black/20 text-black' : 'bg-yellow-500 text-black'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
                {id === 'bookings' && isOwner && totalBookingsBadge > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isActive ? 'bg-black/20 text-black' : 'bg-white/15 text-yellow-400'
                    }`}
                  >
                    {totalBookingsBadge}
                  </span>
                )}
                {ownerBadge && !isOwner && (
                  <Lock className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-black/70' : 'text-gray-500'}`} />
                )}
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 w-full py-2 px-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </aside>

      <main className="flex-1 min-w-0">
        {feedback && (
          <div
            className={`mb-4 px-4 py-3 rounded-lg border text-sm flex items-center justify-between ${
              feedback.type === 'ok'
                ? 'bg-green-500/10 border-green-500/30 text-green-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            <span>{feedback.text}</span>
            <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {!isOwner && user.expiry && getMemberDaysToExpiry(user.expiry) <= 7 && (
          <div className="mb-4 px-4 py-3 rounded-lg border bg-rose-500/10 border-rose-500/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-rose-200">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>
                {getMemberDaysToExpiry(user.expiry) < 0 ? (
                  <>Your membership <strong>expired on {user.expiry}</strong>. Renew now to restore access.</>
                ) : getMemberDaysToExpiry(user.expiry) === 0 ? (
                  <>Your membership <strong>expires today ({user.expiry})</strong>. Renew now to avoid interruption.</>
                ) : (
                  <>Your membership is ending soon — <strong>{getMemberDaysToExpiry(user.expiry)} day{getMemberDaysToExpiry(user.expiry) === 1 ? '' : 's'} left</strong> (expires {user.expiry}).</>
                )}
              </span>
            </div>
            <Link
              to="/memberships"
              className="px-3.5 py-1.5 bg-rose-500 hover:bg-rose-400 text-white font-semibold rounded text-xs shrink-0"
            >
              Renew Plan
            </Link>
          </div>
        )}

        {active === 'overview' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-1">Welcome, {user.name}</h1>
                <p className="text-gray-400">
                  {isOwner
                    ? 'Owner Portal active — view all trainer & session bookings and edit trainers, subscriptions, and equipment.'
                    : 'Your membership is active.'}
                </p>
              </div>
              {isOwner && (
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleNotifyAbsent()}
                    className="px-4 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-semibold rounded text-sm flex items-center gap-2 transition-colors shadow"
                  >
                    <UserX className="w-4 h-4" />
                    Send Attendance Alerts ({absentMembers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNotifyFees()}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded text-sm flex items-center gap-2 transition-colors shadow"
                  >
                    <CreditCard className="w-4 h-4" />
                    Send Fees Alerts ({pendingFeeMembers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNotifyExpiry()}
                    className="px-4 py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-semibold rounded text-sm flex items-center gap-2 transition-colors shadow"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Send Expiry Alerts ({expiringMembers.length})
                  </button>
                </div>
              )}
            </div>

            {!isOwner && hasApprovedPtAccess(null) && (
              <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/10 border border-green-400/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 border border-green-400/40 flex items-center justify-center shrink-0">
                    <Utensils className="w-5 h-5 text-green-300" />
                  </div>
                  <div>
                    <div className="font-bold text-green-200 text-sm">
                      FREE Custom Diet Plan Unlocked with Your PT Membership!
                    </div>
                    <div className="text-xs text-green-100/80">
                      Enter your height, weight, and goals to generate your personalized daily meal plan.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('diet')}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm shrink-0"
                >
                  Create Your Diet Plan →
                </button>
              </div>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {isOwner ? (
                <>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Trainer Bookings</div>
                    <div className="text-2xl font-bold text-yellow-500 mt-1">{trainerBookings.length}</div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Session Bookings</div>
                    <div className="text-2xl font-bold text-yellow-500 mt-1">{sessionBookings.length}</div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Trainers</div>
                    <div className="text-2xl font-bold mt-1">{trainers.length}</div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Equipment Items</div>
                    <div className="text-2xl font-bold mt-1">{equipment.length}</div>
                    {maintenanceCount > 0 && (
                      <div className="text-xs text-amber-400 mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {maintenanceCount} under maintenance
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Active Plan</div>
                    <div className="text-xl font-bold text-yellow-500 mt-1">
                      {currentPlan ? currentPlan.name : 'NONE'}
                    </div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Expiry</div>
                    <div className="text-xl font-bold mt-1">{user.expiry || '—'}</div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">Days Left</div>
                    <div className="text-xl font-bold mt-1">{daysLeft}</div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                    <div className="text-gray-400 text-sm">My Bookings</div>
                    <div className="text-xl font-bold mt-1">{totalBookingsBadge}</div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                <h3 className="font-bold mb-3">
                  {isOwner ? 'Latest Trainer & Session Bookings' : 'Upcoming Booked Sessions'}
                </h3>
                {isOwner ? (
                  <ul className="text-gray-300 text-sm space-y-2">
                    {trainerBookings.slice(0, 3).map(b => (
                      <li key={`t-${b.id}`} className="flex justify-between gap-2">
                        <span className="truncate">
                          <span className="text-yellow-500">{b.memberName}</span> → {b.trainerName}
                        </span>
                        <span className="text-gray-400 shrink-0">{b.preferredDate}</span>
                      </li>
                    ))}
                    {sessionBookings.slice(0, 2).map(b => (
                      <li key={`s-${b.id}`} className="flex justify-between gap-2">
                        <span className="truncate">
                          <span className="text-yellow-500">{b.memberName}</span> → {b.className}
                        </span>
                        <span className="text-gray-400 shrink-0">{b.schedule}</span>
                      </li>
                    ))}
                  </ul>
                ) : bookedClasses.length === 0 ? (
                  <p className="text-gray-400 text-sm">No sessions booked yet.</p>
                ) : (
                  <ul className="text-gray-300 text-sm space-y-2">
                    {bookedClasses.map(c => (
                      <li key={c.id} className="flex justify-between">
                        <span>{c.name} — {c.trainer}</span>
                        <span className="text-gray-400">{c.date} {c.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => selectTab(isOwner ? 'bookings' : 'sessions')}
                  className="mt-4 text-sm text-yellow-500 hover:underline"
                >
                  {isOwner ? 'View all bookings →' : 'Manage sessions →'}
                </button>
              </div>

              <div className="bg-white/5 p-5 rounded-xl border border-white/10">
                <h3 className="font-bold mb-3">Quick Actions</h3>
                <div className="flex flex-wrap gap-2">
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => selectTab('bookings')}
                      className="px-3 py-2 bg-yellow-500 text-black font-semibold rounded text-sm"
                    >
                      View Bookings
                    </button>
                  )}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        openNewClass()
                        setSearchParams({ tab: 'sessions' })
                      }}
                      className="px-3 py-2 bg-green-500 hover:bg-green-400 text-black font-semibold rounded text-sm inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Add Session
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => selectTab('trainers')}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded text-sm"
                  >
                    {isOwner ? 'Edit Trainers' : 'View Trainers'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('subscriptions')}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded text-sm"
                  >
                    {isOwner ? 'Edit Subscriptions' : 'View Subscriptions'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('equipment')}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded text-sm"
                  >
                    {isOwner ? 'Edit Equipment' : 'View Equipment'}
                  </button>
                  {!isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => selectTab('diet')}
                        className="px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/35 rounded text-sm font-semibold inline-flex items-center gap-1.5"
                      >
                        <Utensils className="w-4 h-4" />
                        {hasApprovedPtAccess(null) ? 'Free Diet Plan' : 'Diet Plan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectTab('attendance')}
                        className="px-3 py-2 bg-yellow-500 text-black font-semibold rounded text-sm"
                      >
                        Check In
                      </button>
                    </>
                  )}
                  {isOwner && (
                    <Link
                      to="/admin"
                      className="px-3 py-2 border border-yellow-500/40 text-yellow-400 rounded text-sm"
                    >
                      Admin Stats
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="mt-6 bg-white/5 p-5 rounded-xl border border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-bold text-lg">Member Alerts & Notifications</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Send reminders for pending/overdue fees or check in on members absent 2–3+ days.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleNotifyAbsent()}
                      className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black font-semibold rounded text-sm flex items-center gap-2 transition-colors"
                    >
                      <UserX className="w-4 h-4" />
                      Send Attendance Alerts ({absentMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNotifyFees()}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded text-sm flex items-center gap-2 transition-colors"
                    >
                      <CreditCard className="w-4 h-4" />
                      Send Fees Alerts ({pendingFeeMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNotifyExpiry()}
                      className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white font-semibold rounded text-sm flex items-center gap-2 transition-colors"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Send Expiry Alerts ({expiringMembers.length})
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/5 text-gray-400">
                      <tr>
                        <th className="px-4 py-2.5">Member</th>
                        <th className="px-4 py-2.5">Plan / Fee</th>
                        <th className="px-4 py-2.5">Fee Status</th>
                        <th className="px-4 py-2.5">Membership Expiry</th>
                        <th className="px-4 py-2.5">Absence</th>
                        <th className="px-4 py-2.5 text-right">Send Alert</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {members.map(m => {
                        const expDate = m.expiry || m.feeDueDate
                        const expDays = getMemberDaysToExpiry(expDate)
                        return (
                          <tr key={m.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium">{m.name}</div>
                              <div className="text-xs text-gray-400">{m.email}</div>
                              <div className="text-[11px] text-green-400/90 mt-0.5 flex items-center gap-1">
                                <MessageCircle className="w-3 h-3 shrink-0" />
                                {m.mobile || 'No WhatsApp number'}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div>{m.planName} — ₹{m.feeAmount}</div>
                              <div className="text-xs text-gray-400">Due {m.feeDueDate}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  m.feeStatus === 'Paid'
                                    ? 'bg-green-500/20 text-green-300'
                                    : m.feeStatus === 'Pending'
                                      ? 'bg-amber-500/20 text-amber-300'
                                      : 'bg-red-500/20 text-red-300'
                                }`}
                              >
                                {m.feeStatus}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {expDays < 0 ? (
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-rose-500/20 text-rose-300">
                                  Expired ({expDate})
                                </span>
                              ) : expDays <= 7 ? (
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-rose-500/20 text-rose-300">
                                  {expDays}d left ({expDate})
                                </span>
                              ) : (
                                <span className="text-xs text-gray-300">{expDate}</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {m.daysAbsent >= 2 ? (
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-orange-500/20 text-orange-300">
                                  {m.daysAbsent} days absent
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400">
                                  Active ({m.lastVisitDate})
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleNotifyFees(m.email, m.name)}
                                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded text-xs"
                                >
                                  Fees
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleNotifyAbsent(m.email, m.name)}
                                  className="px-2.5 py-1 bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/30 rounded text-xs"
                                >
                                  Absent
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleNotifyExpiry(m.email, m.name)}
                                  className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded text-xs"
                                >
                                  Expiry
                                </button>
                                {(() => {
                                  const waUrl = buildWhatsAppUrl(
                                    m.mobile,
                                    `Hi ${m.name}, hello from IRONVAULT Fitness regarding your ${m.planName} membership.`,
                                  )
                                  return waUrl ? (
                                    <a
                                      href={waUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/40 rounded text-xs inline-flex items-center gap-1"
                                      title={`Message ${m.name} on WhatsApp`}
                                    >
                                      <MessageCircle className="w-3 h-3" />
                                      WA
                                    </a>
                                  ) : null
                                })()}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {active === 'bookings' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">
                  {isOwner ? 'Trainer & Session Bookings' : 'My Bookings'}
                </h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'See every member who booked a personal trainer or group session.'
                    : 'Track your booked personal trainers and group fitness sessions.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    value={bookingSearch}
                    onChange={e => setBookingSearch(e.target.value)}
                    placeholder="Search member, trainer, class..."
                    className="pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded text-sm w-60"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    refreshData()
                    showMessage('ok', 'Refreshed latest bookings from database.')
                  }}
                  className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/15 rounded text-sm"
                >
                  Refresh
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {[
                { id: 'all' as const, label: `All (${visibleTrainerBookings.length + visibleSessionBookings.length})` },
                { id: 'trainers' as const, label: `Trainer Bookings (${visibleTrainerBookings.length})` },
                { id: 'sessions' as const, label: `Session Bookings (${visibleSessionBookings.length})` },
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBookingFilter(f.id)}
                  className={`px-4 py-1.5 rounded text-sm ${
                    bookingFilter === f.id ? 'bg-yellow-500 text-black font-semibold' : 'bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {(bookingFilter === 'all' || bookingFilter === 'trainers') && (
              <section className="mb-8">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-yellow-500" />
                  Who Booked Trainers
                </h2>
                {visibleTrainerBookings.length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-sm text-gray-400">
                    No trainer bookings found.
                  </div>
                ) : (
                  <div className="bg-white/5 rounded-xl border border-white/10 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/5 text-gray-400">
                        <tr>
                          <th className="px-4 py-3">Member</th>
                          <th className="px-4 py-3">Trainer</th>
                          <th className="px-4 py-3">Preferred Slot</th>
                          <th className="px-4 py-3">Notes</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {visibleTrainerBookings.map(b => (
                          <tr key={b.id}>
                            <td className="px-4 py-3">
                              <div className="font-semibold">{b.memberName}</div>
                              <div className="text-xs text-gray-400">{b.memberEmail}</div>
                            </td>
                            <td className="px-4 py-3 text-yellow-500 font-medium">{b.trainerName}</td>
                            <td className="px-4 py-3 text-gray-300">
                              <div>{b.preferredDate} • {b.preferredTime}</div>
                              <div className="text-xs text-gray-500">Booked {b.bookedAt}</div>
                            </td>
                            <td className="px-4 py-3 text-gray-300 max-w-xs truncate">{b.notes || '—'}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  b.status === 'Confirmed'
                                    ? 'bg-green-500/20 text-green-300'
                                    : 'bg-red-500/20 text-red-300'
                                }`}
                              >
                                {b.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex gap-2">
                                {b.status === 'Confirmed' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = cancelTrainerBooking(b.id)
                                      if (res.ok) showMessage('ok', 'Trainer booking cancelled.')
                                      else showMessage('err', res.error || 'Could not cancel booking.')
                                    }}
                                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded text-xs"
                                  >
                                    Cancel
                                  </button>
                                )}
                                {isOwner && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = removeTrainerBooking(b.id)
                                      if (res.ok) showMessage('ok', 'Trainer booking removed.')
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="p-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded"
                                    aria-label="Remove trainer booking"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {(bookingFilter === 'all' || bookingFilter === 'sessions') && (
              <section>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 text-yellow-500" />
                    {isOwner ? 'Session Slots — Who Booked Every Session' : 'Who Booked Sessions'}
                  </h2>
                  {isOwner && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-gray-400">
                        Showing all {classes.length} sessions separately with booked & empty slots
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          openNewClass()
                          setSearchParams({ tab: 'sessions' })
                        }}
                        className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-xs inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Session
                      </button>
                    </div>
                  )}
                </div>

                {isOwner ? (
                  <div className="space-y-6">
                    {classes.map(cls => {
                      const isPtCls = Boolean(cls.isPersonalTraining)
                      const paidPtMembers = isPtCls
                        ? ptPurchases.filter(
                            p =>
                              p.status === 'Approved' &&
                              p.pricePaid > 0 &&
                              (cls.ptPlanId ? p.ptPlanId === cls.ptPlanId : true),
                          )
                        : []
                      const clsBookings = sessionBookings.filter(b => b.classId === cls.id)
                      const query = bookingSearch.trim().toLowerCase()
                      const filledCount = isPtCls ? paidPtMembers.length : clsBookings.length
                      const emptyCount = Math.max(0, cls.seats - filledCount)
                      const fillPct = cls.seats > 0 ? Math.min(100, Math.round((filledCount / cls.seats) * 100)) : 0
                      const totalSlots = Math.max(cls.seats, filledCount)
                      const slots = Array.from({ length: totalSlots }, (_, idx) => ({
                        slotNumber: idx + 1,
                        booking: clsBookings[idx] || null,
                      }))
                      const matchesSession =
                        !query ||
                        cls.name.toLowerCase().includes(query) ||
                        cls.trainer.toLowerCase().includes(query) ||
                        paidPtMembers.some(
                          p =>
                            p.memberName.toLowerCase().includes(query) ||
                            p.memberEmail.toLowerCase().includes(query),
                        ) ||
                        clsBookings.some(
                          b =>
                            b.memberName.toLowerCase().includes(query) ||
                            b.memberEmail.toLowerCase().includes(query),
                        )
                      if (!matchesSession) return null

                      return (
                        <div
                          key={cls.id}
                          className={`bg-white/5 rounded-xl border overflow-hidden ${
                            isPtCls ? 'border-green-500/35' : 'border-white/10'
                          }`}
                        >
                          <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-lg font-bold text-yellow-500">{cls.name}</h3>
                                {isPtCls && (
                                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-green-500/20 text-green-300 font-semibold border border-green-500/30">
                                    <Lock className="w-3 h-3" />
                                    Paid PT Members Only
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-0.5">
                                Trainer: {cls.trainer} • {cls.date} {cls.time} • {cls.dur} min
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                              <span className="px-2.5 py-1 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                                {isPtCls ? `${paidPtMembers.length} Paid Member${paidPtMembers.length === 1 ? '' : 's'}` : `${filledCount} Booked`}
                              </span>
                              {!isPtCls && (
                                <span className="px-2.5 py-1 rounded bg-white/10 text-gray-300 border border-white/15">
                                  {emptyCount} Empty
                                </span>
                              )}
                              <span className="px-2.5 py-1 rounded bg-black/40 text-gray-400">
                                {cls.seats} Total {isPtCls ? 'Sessions' : 'Slots'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddSlots(cls, 1)}
                                className="px-2.5 py-1 rounded bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30"
                              >
                                +1 Slot
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddSlots(cls, 5)}
                                className="px-2.5 py-1 rounded bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30"
                              >
                                +5 Slots
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  openEditClass(cls)
                                  setSearchParams({ tab: 'sessions' })
                                }}
                                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-gray-200 inline-flex items-center gap-1"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                            </div>
                          </div>

                          <div className="h-1.5 bg-white/5">
                            <div
                              className={`h-full transition-all ${isPtCls ? 'bg-green-500' : 'bg-yellow-500'}`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>

                          {isPtCls ? (
                            <div className="p-4">
                              {paidPtMembers.length === 0 ? (
                                <div className="text-sm text-gray-400 bg-black/25 border border-dashed border-white/15 rounded-lg p-5 text-center">
                                  No paid/approved PT members yet. Only customers who pay for this PT plan and get owner approval can access and book these sessions.
                                </div>
                              ) : (
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {paidPtMembers.map(pm => (
                                    <div
                                      key={pm.id}
                                      className="p-3.5 rounded-lg bg-green-500/10 border border-green-500/35 space-y-2"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                          <div className="text-[10px] uppercase tracking-wider text-green-400 font-bold">
                                            Paid PT • ₹{pm.pricePaid}
                                          </div>
                                          <div className="font-semibold text-sm truncate mt-0.5">
                                            {pm.memberName}
                                          </div>
                                          <div className="text-xs text-gray-300 truncate">
                                            {pm.memberEmail}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                                        <span className="text-xs text-gray-300 font-semibold">
                                          Sessions: {pm.sessionsUsed} / {cls.seats}
                                        </span>
                                        <div className="inline-flex gap-1">
                                          <button
                                            type="button"
                                            onClick={() => adjustPtSessionsUsed(pm.id, -1)}
                                            className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold"
                                          >
                                            −
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => adjustPtSessionsUsed(pm.id, 1)}
                                            className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold"
                                          >
                                            +
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                          <div className="p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {slots.map(({ slotNumber, booking }) =>
                              booking ? (
                                <div
                                  key={`slot-${cls.id}-${slotNumber}`}
                                  className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/40 flex items-start justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <div className="text-[10px] uppercase tracking-wider text-yellow-400 font-bold">
                                      Slot {slotNumber} • Booked
                                    </div>
                                    <div className="font-semibold text-sm truncate mt-1">
                                      {booking.memberName}
                                    </div>
                                    <div className="text-xs text-gray-300 truncate">
                                      {booking.memberEmail}
                                    </div>
                                    <div className="text-[11px] text-gray-400 mt-1">
                                      {booking.bookedAt}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = removeSessionBooking(booking.id)
                                      if (res.ok) showMessage('ok', `Removed ${booking.memberName} from ${cls.name} Slot ${slotNumber}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="p-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded shrink-0"
                                    aria-label={`Remove ${booking.memberName} from Slot ${slotNumber}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div
                                  key={`slot-${cls.id}-${slotNumber}`}
                                  className="p-3 rounded-lg border border-dashed border-white/15 bg-black/20 flex flex-col justify-center min-h-[82px]"
                                >
                                  <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
                                    Slot {slotNumber}
                                  </div>
                                  <div className="text-sm text-gray-500 mt-1 italic">Empty</div>
                                </div>
                              ),
                            )}
                          </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : visibleSessionBookings.length === 0 ? (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-sm text-gray-400">
                    No session bookings found.
                  </div>
                ) : (
                  <div className="bg-white/5 rounded-xl border border-white/10 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/5 text-gray-400">
                        <tr>
                          <th className="px-4 py-3">Member</th>
                          <th className="px-4 py-3">Session / Class</th>
                          <th className="px-4 py-3">Trainer</th>
                          <th className="px-4 py-3">Schedule</th>
                          <th className="px-4 py-3">Booked On</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {visibleSessionBookings.map(b => (
                          <tr key={b.id}>
                            <td className="px-4 py-3">
                              <div className="font-semibold">{b.memberName}</div>
                              <div className="text-xs text-gray-400">{b.memberEmail}</div>
                            </td>
                            <td className="px-4 py-3 text-yellow-500 font-medium">{b.className}</td>
                            <td className="px-4 py-3 text-gray-300">{b.trainerName}</td>
                            <td className="px-4 py-3 text-gray-300">{b.schedule}</td>
                            <td className="px-4 py-3 text-gray-400">{b.bookedAt}</td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  const res = toggleClassBooking(b.classId)
                                  if (res.ok) showMessage('ok', `Cancelled ${b.className}.`)
                                  else showMessage('err', res.error || 'Could not cancel.')
                                }}
                                className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded text-xs"
                              >
                                Cancel
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {active === 'profile' && (
          <div className="max-w-xl">
            <h1 className="text-2xl font-bold mb-1">Profile Settings</h1>
            <p className="text-gray-400 text-sm mb-6">Update your personal details.</p>
            <form onSubmit={handleProfileSubmit} className="space-y-4 bg-white/5 p-6 rounded-xl border border-white/10">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Full Name</label>
                <input
                  value={profileForm.name}
                  onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-4 py-2 bg-black/40 rounded border border-white/10"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Email (read-only)</label>
                <input
                  value={user.email}
                  disabled
                  className="w-full px-4 py-2 bg-white/5 rounded border border-white/10 text-gray-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Mobile</label>
                <input
                  value={profileForm.mobile}
                  onChange={e => setProfileForm({ ...profileForm, mobile: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2 bg-black/40 rounded border border-white/10"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={profileForm.dob}
                    onChange={e => setProfileForm({ ...profileForm, dob: e.target.value })}
                    className="w-full px-4 py-2 bg-black/40 rounded border border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Gender</label>
                  <select
                    value={profileForm.gender}
                    onChange={e => setProfileForm({ ...profileForm, gender: e.target.value })}
                    className="w-full px-4 py-2 bg-black/40 rounded border border-white/10"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-yellow-500 text-black font-semibold rounded hover:bg-yellow-400"
              >
                Save Profile
              </button>
            </form>
          </div>
        )}

        {active === 'membership' && (
          <div>
            <h1 className="text-2xl font-bold mb-1">My Membership</h1>
            <p className="text-gray-400 text-sm mb-6">Your current subscription status and included perks.</p>
            {currentPlan ? (
              <div className="bg-white/5 p-6 rounded-xl border border-yellow-500/40 max-w-2xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-yellow-500">Current Plan</div>
                    <h2 className="text-3xl font-bold mt-1">{currentPlan.name}</h2>
                    <p className="text-gray-400 text-sm mt-2">{currentPlan.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold text-yellow-500">₹{currentPlan.price}/mo</div>
                    <div className="text-xs text-gray-400 mt-1">Valid until {user.expiry}</div>
                  </div>
                </div>
                <ul className="mt-5 grid sm:grid-cols-2 gap-2 text-sm text-gray-200">
                  {currentPlan.benefits.map(b => (
                    <li key={b} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-yellow-500 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/memberships"
                    className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded text-sm"
                  >
                    Compare All Plans
                  </Link>
                  <button
                    type="button"
                    onClick={() => selectTab('subscriptions')}
                    className="px-4 py-2 border border-white/20 rounded text-sm hover:border-yellow-500"
                  >
                    {isOwner ? 'Manage Subscriptions' : 'View Subscriptions'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-400">No subscription plans available.</p>
            )}
          </div>
        )}

        {active === 'trainers' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">Trainer Profiles</h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'Add, edit, or remove trainers. Changes sync to the public Trainers page.'
                    : 'View our certified coaches. Editing is restricted to the gym owner.'}
                </p>
              </div>
              {isOwner ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => selectTab('attendance')}
                    className="px-4 py-2 border border-yellow-500/40 text-yellow-400 hover:bg-yellow-500/10 rounded text-sm font-semibold flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Mark Trainer Attendance
                  </button>
                  <button
                    type="button"
                    onClick={openNewTrainer}
                    className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded text-sm flex items-center gap-2 hover:bg-yellow-400"
                  >
                    <Plus className="w-4 h-4" />
                    Add Trainer
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300">
                  <Lock className="w-4 h-4 text-yellow-500" />
                  View only — Only the owner can edit trainer profiles
                </div>
              )}
            </div>

            {isOwner && editingTrainerId !== null && (
              <form
                onSubmit={handleTrainerSubmit}
                className="mb-6 bg-white/5 border border-yellow-500/40 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">
                    {editingTrainerId === 'new' ? 'Add New Trainer' : 'Edit Trainer Profile'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingTrainerId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Name</label>
                    <input
                      required
                      value={trainerForm.name}
                      onChange={e => setTrainerForm({ ...trainerForm, name: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Specialization</label>
                    <input
                      required
                      value={trainerForm.spec}
                      onChange={e => setTrainerForm({ ...trainerForm, spec: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Experience (years)</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={trainerForm.exp}
                      onChange={e => setTrainerForm({ ...trainerForm, exp: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Rating (1–5)</label>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={5}
                      value={trainerForm.rating}
                      onChange={e => setTrainerForm({ ...trainerForm, rating: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Image URL</label>
                  <input
                    value={trainerForm.img}
                    onChange={e => setTrainerForm({ ...trainerForm, img: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={trainerForm.bio}
                    onChange={e => setTrainerForm({ ...trainerForm, bio: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    {editingTrainerId === 'new' ? 'Create Trainer' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTrainerId(null)}
                    className="px-5 py-2 border border-white/20 rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trainers.map(t => (
                <div key={t.id} className="bg-white/5 rounded-xl overflow-hidden border border-white/10 flex flex-col">
                  <img src={t.img} alt={t.name} className="w-full h-44 object-cover" />
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-bold text-lg">{t.name}</h3>
                    <p className="text-yellow-500 text-sm">{t.spec}</p>
                    <p className="text-gray-400 text-xs mt-1">{t.exp} yrs • ⭐ {t.rating}</p>
                    <p className="text-gray-300 text-sm mt-2 flex-1">{t.bio}</p>
                    {isOwner && (
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditTrainer(t)}
                          className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded text-sm flex items-center justify-center gap-1.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTrainer(t)}
                          className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm"
                          aria-label={`Delete ${t.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'subscriptions' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">Subscription Plans</h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'Create, edit, or delete membership plans. Changes sync to Memberships and Home.'
                    : 'Browse available plans. Only the gym owner can modify subscriptions.'}
                </p>
              </div>
              {isOwner ? (
                <button
                  type="button"
                  onClick={openNewPlan}
                  className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded text-sm flex items-center gap-2 hover:bg-yellow-400"
                >
                  <Plus className="w-4 h-4" />
                  Add Plan
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300">
                  <Lock className="w-4 h-4 text-yellow-500" />
                  View only — Only the owner can edit subscriptions
                </div>
              )}
            </div>

            {isOwner && editingPlanId !== null && (
              <form
                onSubmit={handlePlanSubmit}
                className="mb-6 bg-white/5 border border-yellow-500/40 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">
                    {editingPlanId === 'new' ? 'Add Subscription Plan' : 'Edit Subscription Plan'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingPlanId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Plan Name</label>
                    <input
                      required
                      value={planForm.name}
                      onChange={e => setPlanForm({ ...planForm, name: e.target.value })}
                      placeholder="e.g. PLATINUM"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Monthly Price (₹)</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={planForm.price}
                      onChange={e => setPlanForm({ ...planForm, price: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Short Description</label>
                  <input
                    value={planForm.desc}
                    onChange={e => setPlanForm({ ...planForm, desc: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Benefits (one per line)</label>
                  <textarea
                    rows={4}
                    value={planForm.benefits}
                    onChange={e => setPlanForm({ ...planForm, benefits: e.target.value })}
                    placeholder="Full gym access&#10;Group classes"
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-200">
                  <input
                    type="checkbox"
                    checked={planForm.popular}
                    onChange={e => setPlanForm({ ...planForm, popular: e.target.checked })}
                  />
                  Highlight as Popular plan
                </label>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    {editingPlanId === 'new' ? 'Create Plan' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPlanId(null)}
                    className="px-5 py-2 border border-white/20 rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map(p => (
                <div
                  key={p.id}
                  className={`bg-white/5 p-6 rounded-xl border flex flex-col ${
                    p.popular ? 'border-yellow-500' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">{p.name}</h3>
                    {p.popular && (
                      <span className="text-[10px] uppercase tracking-wider bg-yellow-500 text-black px-2 py-0.5 rounded font-semibold">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="text-3xl font-bold text-yellow-500 my-3">₹{p.price}/mo</div>
                  <p className="text-gray-400 text-sm mb-4">{p.desc}</p>
                  <ul className="space-y-1.5 text-sm text-gray-300 flex-1 mb-5">
                    {p.benefits.map(b => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>
                  {isOwner ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPlan(p)}
                        className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded text-sm flex items-center justify-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePlan(p)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-2 text-xs text-gray-400 border border-white/10 rounded">
                      Managed by Owner
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'equipment' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">Gym Equipment</h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'Add, edit, or delete gym equipment. Changes sync live to the public Equipment page.'
                    : 'Browse available equipment. Editing is restricted to the gym owner.'}
                </p>
              </div>
              {isOwner ? (
                <button
                  type="button"
                  onClick={openNewEquipment}
                  className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded text-sm flex items-center gap-2 hover:bg-yellow-400"
                >
                  <Plus className="w-4 h-4" />
                  Add Equipment
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300">
                  <Lock className="w-4 h-4 text-yellow-500" />
                  View only — Only the owner can edit equipment
                </div>
              )}
            </div>

            {isOwner && editingEquipmentId !== null && (
              <form
                onSubmit={handleEquipmentSubmit}
                className="mb-6 bg-white/5 border border-yellow-500/40 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">
                    {editingEquipmentId === 'new' ? 'Add New Equipment' : 'Edit Equipment'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingEquipmentId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Name</label>
                    <input
                      required
                      value={equipmentForm.name}
                      onChange={e => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
                      placeholder="e.g. Cable Crossover"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Category</label>
                    <input
                      required
                      value={equipmentForm.cat}
                      onChange={e => setEquipmentForm({ ...equipmentForm, cat: e.target.value })}
                      placeholder="e.g. Strength"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Level</label>
                    <select
                      value={equipmentForm.level}
                      onChange={e => setEquipmentForm({ ...equipmentForm, level: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Purpose</label>
                    <input
                      value={equipmentForm.purpose}
                      onChange={e => setEquipmentForm({ ...equipmentForm, purpose: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Target Muscles</label>
                    <input
                      value={equipmentForm.muscles}
                      onChange={e => setEquipmentForm({ ...equipmentForm, muscles: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Image URL</label>
                  <input
                    value={equipmentForm.img}
                    onChange={e => setEquipmentForm({ ...equipmentForm, img: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={equipmentForm.desc}
                    onChange={e => setEquipmentForm({ ...equipmentForm, desc: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-3">
                  <label className="flex items-center gap-2 text-sm text-amber-300 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={equipmentForm.underMaintenance}
                      onChange={e =>
                        setEquipmentForm({
                          ...equipmentForm,
                          underMaintenance: e.target.checked,
                          maintenanceNote: e.target.checked ? equipmentForm.maintenanceNote : '',
                        })
                      }
                    />
                    Mark as Under Maintenance (displayed on public Equipment page)
                  </label>
                  {equipmentForm.underMaintenance && (
                    <div>
                      <label className="block text-xs text-amber-200/80 mb-1">
                        Maintenance Note (optional)
                      </label>
                      <input
                        value={equipmentForm.maintenanceNote}
                        onChange={e =>
                          setEquipmentForm({ ...equipmentForm, maintenanceNote: e.target.value })
                        }
                        placeholder="e.g. Belt replacement — back in service Friday"
                        className="w-full px-3 py-2 bg-black/40 rounded border border-amber-500/30 text-sm"
                      />
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    {editingEquipmentId === 'new' ? 'Create Equipment' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingEquipmentId(null)}
                    className="px-5 py-2 border border-white/20 rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {equipment.map(item => (
                <div
                  key={item.id}
                  className={`bg-white/5 rounded-xl overflow-hidden border flex flex-col ${
                    item.underMaintenance ? 'border-amber-500/60' : 'border-white/10'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={item.img}
                      alt={item.name}
                      className={`w-full h-40 object-cover ${
                        item.underMaintenance ? 'opacity-60 grayscale-[30%]' : ''
                      }`}
                    />
                    {item.underMaintenance ? (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 text-black text-xs font-bold shadow">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Under Maintenance
                      </span>
                    ) : (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-green-500/90 text-black text-[11px] font-semibold">
                        Available
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-yellow-500 text-xs">{item.cat} • {item.level}</p>
                    <p className="text-gray-300 text-sm mt-2 flex-1">{item.desc}</p>
                    {item.underMaintenance && item.maintenanceNote && (
                      <div className="mt-2 px-2.5 py-1.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                        {item.maintenanceNote}
                      </div>
                    )}
                    <p className="text-gray-400 text-xs mt-2">Purpose: {item.purpose || '—'}</p>
                    <p className="text-gray-400 text-xs">Muscles: {item.muscles || '—'}</p>
                    {isOwner && (
                      <div className="mt-4 space-y-2">
                        <button
                          type="button"
                          onClick={() => handleToggleMaintenance(item)}
                          className={`w-full py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                            item.underMaintenance
                              ? 'bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30'
                              : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {item.underMaintenance ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Mark Available
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Mark Under Maintenance
                            </>
                          )}
                        </button>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditEquipment(item)}
                            className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded text-sm flex items-center justify-center gap-1.5"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEquipment(item)}
                            className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === 'sessions' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">Sessions & Classes</h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'Edit session timings, increase or change slots, or add new sessions. Syncs live to Supabase and /classes.'
                    : 'Book or cancel your upcoming group sessions.'}
                </p>
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={openNewClass}
                  className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded text-sm flex items-center gap-2 hover:bg-yellow-400"
                >
                  <Plus className="w-4 h-4" />
                  Add Session
                </button>
              )}
            </div>

            {isOwner && editingClassId !== null && (
              <form
                onSubmit={handleClassSubmit}
                className="mb-6 bg-white/5 border border-yellow-500/40 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">
                    {editingClassId === 'new' ? 'Add New Session' : 'Edit Session Timings & Slots'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingClassId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Session Name</label>
                    <input
                      required
                      value={classForm.name}
                      onChange={e => setClassForm({ ...classForm, name: e.target.value })}
                      placeholder="e.g. Zumba"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Trainer</label>
                    <input
                      required
                      list="trainer-names"
                      value={classForm.trainer}
                      onChange={e => setClassForm({ ...classForm, trainer: e.target.value })}
                      placeholder="Trainer name"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                    <datalist id="trainer-names">
                      {trainers.map(t => (
                        <option key={t.id} value={t.name} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Day</label>
                    <input
                      required
                      value={classForm.date}
                      onChange={e => setClassForm({ ...classForm, date: e.target.value })}
                      placeholder="e.g. Mon or Mon-Fri"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Start Time</label>
                    <input
                      required
                      type="time"
                      value={classForm.time}
                      onChange={e => setClassForm({ ...classForm, time: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Duration (minutes)</label>
                    <input
                      required
                      type="number"
                      min={10}
                      max={240}
                      value={classForm.dur}
                      onChange={e => setClassForm({ ...classForm, dur: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Total Slots</label>
                    <input
                      required
                      type="number"
                      min={1}
                      max={200}
                      value={classForm.seats}
                      onChange={e => setClassForm({ ...classForm, seats: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={classForm.desc}
                    onChange={e => setClassForm({ ...classForm, desc: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    {editingClassId === 'new' ? 'Create Session' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingClassId(null)}
                    className="px-5 py-2 border border-white/20 rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {classes.map(c => {
                const isBooked = bookedClassIds.includes(c.id)
                const bookedCount = sessionBookings.filter(b => b.classId === c.id).length
                const emptyCount = Math.max(0, c.seats - bookedCount)
                const isPt = Boolean(c.isPersonalTraining)
                const ptUnlocked = !isPt || hasApprovedPtAccess(c.ptPlanId)
                const ptStatus = isPt && c.ptPlanId ? getPtPlanStatus(c.ptPlanId) : 'None'
                const ptPurchase = isPt && c.ptPlanId ? getPtPurchaseForUser(c.ptPlanId) : undefined
                const ptTotal = c.seats
                const ptUsed = ptPurchase?.sessionsUsed || 0
                const ptLeft = Math.max(0, ptTotal - ptUsed)
                const ptPct = ptTotal > 0 ? Math.min(100, Math.round((ptUsed / ptTotal) * 100)) : 0
                return (
                  <div
                    key={c.id}
                    className={`bg-white/5 p-5 rounded-xl border flex flex-col ${
                      isPt && !isOwner && !ptUnlocked
                        ? 'border-amber-500/40'
                        : isPt && ptUnlocked
                          ? 'border-green-500/40'
                          : 'border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold">{c.name}</h3>
                        {isPt && !isOwner && !ptUnlocked && (
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                            <Lock className="w-3 h-3" />
                            {ptStatus === 'Pending' ? 'Pending Approval' : 'PT Locked'}
                          </span>
                        )}
                        {isPt && (isOwner || ptUnlocked) && (
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-green-500/20 text-green-300 font-semibold border border-green-500/30">
                            <Unlock className="w-3 h-3" />
                            Personal Training
                          </span>
                        )}
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-yellow-500 shrink-0">
                        {isPt && !isOwner && ptUnlocked
                          ? `${ptUsed}/${ptTotal} booked • ${ptLeft} left`
                          : isPt
                            ? `${c.seats} sessions total`
                            : `${bookedCount}/${c.seats} booked • ${emptyCount} empty`}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">
                      {c.trainer} • {c.date} {c.time} • {c.dur} min
                    </p>
                    <p className="text-gray-300 text-sm mt-2 flex-1">{c.desc}</p>
                    {isPt && !isOwner && ptUnlocked && (
                      <div className="mt-3 p-3 rounded-lg bg-black/30 border border-green-500/25 space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-green-300">Sessions Booked: {ptUsed} / {ptTotal}</span>
                          <span className="text-gray-300">{ptLeft} remaining</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-green-500 transition-all"
                            style={{ width: `${ptPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {isOwner ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddSlots(c, 1)}
                          className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded text-xs font-semibold"
                        >
                          +1 Slot
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddSlots(c, 5)}
                          className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded text-xs font-semibold"
                        >
                          +5 Slots
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditClass(c)}
                          className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded text-xs flex items-center gap-1.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit Timing & Slots
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClass(c)}
                          className="px-2.5 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-xs ml-auto"
                          aria-label={`Delete ${c.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : isPt && !ptUnlocked ? (
                      <button
                        type="button"
                        onClick={() => selectTab('pt')}
                        className="mt-4 px-4 py-2 rounded font-semibold text-sm self-start bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 inline-flex items-center gap-2"
                      >
                        <Lock className="w-4 h-4" />
                        {ptStatus === 'Pending'
                          ? 'Pending Owner Approval'
                          : 'Unlock via Personal Trainer Plan'}
                      </button>
                    ) : isPt && ptUnlocked && c.ptPlanId ? (
                      <button
                        type="button"
                        disabled={ptLeft === 0}
                        onClick={() => {
                          const res = bookPtSessionCount(c.ptPlanId!)
                          if (res.ok) showMessage('ok', `Booked session ${ptUsed + 1} of ${ptTotal} for ${c.name}!`)
                          else showMessage('err', res.error || 'Could not book PT session.')
                        }}
                        className="mt-4 px-4 py-2 rounded font-semibold text-sm self-start bg-yellow-500 hover:bg-yellow-400 text-black disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {ptLeft === 0
                          ? `All ${ptTotal}/${ptTotal} Sessions Booked`
                          : `Book Session (${ptUsed + 1}/${ptTotal})`}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const res = toggleClassBooking(c.id)
                          if (res.ok) showMessage('ok', isBooked ? `Cancelled ${c.name}.` : `Booked ${c.name}!`)
                          else showMessage('err', res.error || 'Could not update booking.')
                        }}
                        className={`mt-4 px-4 py-2 rounded font-semibold text-sm self-start ${
                          isBooked
                            ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
                            : 'bg-yellow-500 text-black hover:bg-yellow-400'
                        }`}
                      >
                        {isBooked ? 'Cancel Booking' : 'Book Session'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {active === 'pt' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-yellow-500" />
                  {isOwner ? 'Personal Trainer Plans & Approvals' : 'Personal Trainer Plans'}
                </h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'Manage Personal Trainer packages and approve customer requests to unlock their private PT sessions inside the Sessions tab.'
                    : 'Purchase a Personal Trainer plan to unlock private 1-on-1 sessions in the Sessions section (unlocked after owner approval).'}
                </p>
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={openNewPt}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add PT Plan
                </button>
              )}
            </div>

            {!isOwner &&
              ptPurchases.some(
                p =>
                  p.memberEmail.toLowerCase() === user.email.toLowerCase() &&
                  (p.status === 'Approved' || p.status === 'Pending'),
              ) && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/10 border border-green-400/50 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 border border-green-400/40 flex items-center justify-center shrink-0">
                      <Utensils className="w-5 h-5 text-green-300" />
                    </div>
                    <div>
                      <div className="font-bold text-green-200 text-sm">
                        {hasApprovedPtAccess(null)
                          ? 'Your FREE Custom Diet Plan is Ready!'
                          : 'FREE Custom Diet Plan Included (Pending Owner Approval)'}
                      </div>
                      <div className="text-xs text-green-100/80">
                        {hasApprovedPtAccess(null)
                          ? 'Click the button to unlock and build your personalized diet plan right now.'
                          : 'Once the owner approves your PT membership, your custom diet plan unlocks automatically.'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      selectTab('diet')
                      showMessage(
                        'ok',
                        hasApprovedPtAccess(null)
                          ? 'FREE Custom Diet Plan unlocked! Enter your details below to create your plan.'
                          : 'Your FREE Custom Diet Plan is linked to your PT purchase and will unlock once approved by the owner.',
                      )
                    }}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Unlock className="w-4 h-4" />
                    Unlock Custom Diet Plan
                  </button>
                </div>
              )}

            {isOwner && editingPtId !== null && (
              <form
                onSubmit={handlePtSubmit}
                className="bg-white/5 border border-yellow-500/40 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">
                    {editingPtId === 'new' ? 'Add Personal Trainer Plan' : 'Edit Personal Trainer Plan'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingPtId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-xs text-gray-400 mb-1">Plan Name</label>
                    <input
                      required
                      value={ptForm.name}
                      onChange={e => setPtForm({ ...ptForm, name: e.target.value })}
                      placeholder="e.g. 1-on-1 Strength Mastery"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Trainer</label>
                    <input
                      required
                      list="pt-trainer-names"
                      value={ptForm.trainerName}
                      onChange={e => setPtForm({ ...ptForm, trainerName: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                    <datalist id="pt-trainer-names">
                      {trainers.map(t => (
                        <option key={t.id} value={t.name} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Price (₹)</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={ptForm.price}
                      onChange={e => setPtForm({ ...ptForm, price: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Duration (days)</label>
                    <input
                      type="number"
                      min={1}
                      value={ptForm.durationDays}
                      onChange={e => setPtForm({ ...ptForm, durationDays: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Private Sessions Count</label>
                    <input
                      type="number"
                      min={1}
                      value={ptForm.sessionCount}
                      onChange={e => setPtForm({ ...ptForm, sessionCount: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-gray-400 mb-1">Short Description</label>
                    <input
                      value={ptForm.desc}
                      onChange={e => setPtForm({ ...ptForm, desc: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Features (one per line)</label>
                  <textarea
                    rows={4}
                    value={ptForm.features}
                    onChange={e => setPtForm({ ...ptForm, features: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    {editingPtId === 'new' ? 'Create PT Plan' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPtId(null)}
                    className="px-5 py-2 border border-white/20 rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ptPlans.map(plan => {
                const status = getPtPlanStatus(plan.id)
                const unlocked = hasApprovedPtAccess(plan.id)
                const linkedSessions = classes.filter(c => c.isPersonalTraining && c.ptPlanId === plan.id)
                const approvedCount = ptPurchases.filter(
                  p => p.ptPlanId === plan.id && p.status === 'Approved',
                ).length

                return (
                  <div
                    key={plan.id}
                    className={`bg-white/5 rounded-xl border p-5 flex flex-col ${
                      unlocked
                        ? 'border-green-500/40'
                        : status === 'Pending'
                          ? 'border-amber-500/40'
                          : 'border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 font-semibold">
                          Coach: {plan.trainerName}
                        </span>
                        <h3 className="text-lg font-bold mt-2">{plan.name}</h3>
                      </div>
                      {isOwner ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-gray-300 shrink-0">
                          {approvedCount} active
                        </span>
                      ) : unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-green-500/20 text-green-300 font-semibold shrink-0">
                          <Unlock className="w-3 h-3" />
                          Unlocked
                        </span>
                      ) : status === 'Pending' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold shrink-0">
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-white/10 text-gray-300 font-semibold shrink-0">
                          <Lock className="w-3 h-3 text-yellow-500" />
                          Locked
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2 my-2">
                      <span className="text-2xl font-bold text-yellow-500">₹{plan.price}</span>
                      <span className="text-xs text-gray-400">
                        • {plan.sessionCount} sessions • {plan.durationDays} days
                      </span>
                    </div>
                    <div className="mb-3 px-3 py-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/10 border border-green-400/50 text-green-300 text-xs font-bold flex items-center gap-2 shadow-sm">
                      <Utensils className="w-4 h-4 shrink-0 text-green-400" />
                      <span>FREE Custom Diet Plan Included!</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-4">{plan.desc}</p>

                    <ul className="space-y-1.5 text-xs text-gray-200 mb-4">
                      {plan.features.map((f, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    {linkedSessions.length > 0 && (
                      <div className="mb-4 p-3 rounded-lg bg-black/30 border border-white/10 text-xs">
                        <div className="font-semibold text-gray-300 mb-1.5 flex items-center justify-between gap-1.5">
                          <span className="flex items-center gap-1.5">
                            {unlocked ? (
                              <Unlock className="w-3.5 h-3.5 text-green-400" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-amber-400" />
                            )}
                            Linked Sessions ({linkedSessions.length})
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {unlocked ? 'Unlocked' : 'Locked in Sessions'}
                          </span>
                        </div>
                        <div className="max-h-28 overflow-y-auto space-y-0.5 pr-1">
                          {linkedSessions.map(s => (
                            <div key={s.id} className="text-gray-400 truncate">
                              • {s.name} ({s.date} {s.time})
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {isOwner ? (
                      <div className="mt-auto space-y-2.5">
                        <div className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/25 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-yellow-400">
                              Enable PT Session
                            </span>
                            <span className="text-gray-300">
                              {linkedSessions.length > 0
                                ? `Enabled (${linkedSessions[0].seats} sessions)`
                                : 'Not enabled'}
                            </span>
                          </div>
                          <div className="flex gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={
                                ptEnableDrafts[plan.id] !== undefined
                                  ? ptEnableDrafts[plan.id]
                                  : String(plan.sessionCount)
                              }
                              onChange={e =>
                                setPtEnableDrafts(prev => ({
                                  ...prev,
                                  [plan.id]: e.target.value,
                                }))
                              }
                              className="w-20 px-2 py-1.5 bg-black/50 border border-white/15 rounded text-xs"
                              aria-label={`Number of sessions to enable for ${plan.name}`}
                            />
                            <button
                              type="button"
                              disabled={ptSyncingId === plan.id}
                              onClick={() => {
                                const raw =
                                  ptEnableDrafts[plan.id] !== undefined
                                    ? Number(ptEnableDrafts[plan.id])
                                    : plan.sessionCount
                                handleEnablePtSessions(plan, Number.isFinite(raw) ? raw : plan.sessionCount)
                              }}
                              className="flex-1 px-2.5 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-xs disabled:opacity-50"
                            >
                              {ptSyncingId === plan.id ? 'Updating...' : 'Enable Sessions'}
                            </button>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={ptSyncingId === plan.id}
                              onClick={() => handleEnablePtSessions(plan, plan.sessionCount)}
                              className="flex-1 py-1 bg-green-500/15 hover:bg-green-500/25 text-green-300 border border-green-500/30 rounded text-[11px] font-medium disabled:opacity-50"
                            >
                              Enable All ({plan.sessionCount})
                            </button>
                            {linkedSessions.length > 0 && (
                              <button
                                type="button"
                                disabled={ptSyncingId === plan.id}
                                onClick={() => handleEnablePtSessions(plan, 0)}
                                className="px-2.5 py-1 bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 rounded text-[11px] disabled:opacity-50"
                              >
                                Disable All
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditPt(plan)}
                            className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded text-sm flex items-center justify-center gap-1.5"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePt(plan)}
                            className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm"
                            aria-label={`Delete ${plan.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : unlocked ? (
                      <div className="mt-auto space-y-2">
                        <button
                          type="button"
                          onClick={() => selectTab('sessions')}
                          className="w-full py-2.5 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 font-semibold rounded text-sm"
                        >
                          Go to Unlocked Sessions →
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            selectTab('diet')
                            showMessage(
                              'ok',
                              'FREE Custom Diet Plan unlocked! Enter your height, weight, and goals to create your diet plan.',
                            )
                          }}
                          className="w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm flex items-center justify-center gap-1.5"
                        >
                          <Unlock className="w-4 h-4" />
                          Unlock Custom Diet Plan →
                        </button>
                      </div>
                    ) : status === 'Pending' ? (
                      <div className="mt-auto space-y-2">
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold rounded text-sm cursor-not-allowed"
                        >
                          Pending Owner Approval...
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            selectTab('diet')
                            showMessage(
                              'ok',
                              'Your FREE Custom Diet Plan request is sent with your PT membership. It unlocks as soon as the owner approves.',
                            )
                          }}
                          className="w-full py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/40 font-semibold rounded text-xs flex items-center justify-center gap-1.5"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          Unlock Custom Diet Plan →
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRequestPt(plan)}
                        className="mt-auto w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <Unlock className="w-4 h-4" />
                        {status === 'Rejected'
                          ? `Request Again — ₹${plan.price}`
                          : `Buy PT Plan — ₹${plan.price}`}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {isOwner && (
              <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 font-bold text-sm flex flex-wrap items-center justify-between gap-2">
                  <span>Personal Trainer Requests & Approvals</span>
                  <span className="text-xs font-normal text-gray-400">
                    {ptPurchases.filter(p => p.status === 'Pending').length} pending •{' '}
                    {ptPurchases.filter(p => p.status === 'Approved').length} approved
                  </span>
                </div>
                {ptPurchases.length === 0 ? (
                  <div className="p-6 text-sm text-gray-400 text-center">
                    No Personal Trainer requests yet. When a customer purchases a PT plan, approve it here to unlock their private PT sessions inside the Sessions section.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/5 text-gray-400">
                        <tr>
                          <th className="px-4 py-2.5">Customer</th>
                          <th className="px-4 py-2.5">PT Plan / Trainer</th>
                          <th className="px-4 py-2.5">Price</th>
                          <th className="px-4 py-2.5">Sessions Used</th>
                          <th className="px-4 py-2.5">Requested On</th>
                          <th className="px-4 py-2.5">Status</th>
                          <th className="px-4 py-2.5 text-right">Permission</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {ptPurchases.map(p => {
                          const relatedPlan = ptPlans.find(pl => pl.id === p.ptPlanId)
                          const totalSessions = Math.max(
                            relatedPlan?.sessionsEnabled || 0,
                            relatedPlan?.sessionCount || 1,
                          )
                          return (
                          <tr key={p.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium">{p.memberName}</div>
                              <div className="text-xs text-gray-400">{p.memberEmail}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-yellow-500 font-medium">{p.ptPlanName}</div>
                              <div className="text-xs text-gray-400">{p.trainerName}</div>
                            </td>
                            <td className="px-4 py-3 font-semibold">₹{p.pricePaid}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => adjustPtSessionsUsed(p.id, -1)}
                                  className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold"
                                  aria-label="Decrease sessions used"
                                >
                                  −
                                </button>
                                <span className="text-xs font-semibold text-yellow-300 min-w-[54px] text-center">
                                  {p.sessionsUsed} / {totalSessions}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => adjustPtSessionsUsed(p.id, 1)}
                                  className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold"
                                  aria-label="Increase sessions used"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-400">{p.purchasedAt}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                  p.status === 'Approved'
                                    ? 'bg-green-500/20 text-green-300'
                                    : p.status === 'Rejected'
                                      ? 'bg-red-500/20 text-red-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex gap-2">
                                {p.status !== 'Approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = updatePtPurchaseStatus(p.id, 'Approved')
                                      if (res.ok) showMessage('ok', `Approved & unlocked ${p.ptPlanName} sessions for ${p.memberName}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="px-2.5 py-1 bg-green-500 hover:bg-green-400 text-black font-semibold rounded text-xs"
                                  >
                                    Approve & Unlock
                                  </button>
                                )}
                                {p.status === 'Approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = updatePtPurchaseStatus(p.id, 'Rejected')
                                      if (res.ok) showMessage('ok', `Locked ${p.ptPlanName} sessions for ${p.memberName}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-gray-200 rounded text-xs"
                                  >
                                    Lock
                                  </button>
                                )}
                                {p.status === 'Pending' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = updatePtPurchaseStatus(p.id, 'Rejected')
                                      if (res.ok) showMessage('ok', `Rejected request from ${p.memberName}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="px-2.5 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded text-xs"
                                  >
                                    Reject
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {active === 'diet' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Utensils className="w-6 h-6 text-yellow-500" />
                  {isOwner ? 'Diet Plans & Purchases' : 'Diet Plans'}
                </h1>
                <p className="text-gray-400 text-sm mt-1">
                  {isOwner
                    ? 'Create or edit diet plans and see every customer who unlocked a plan.'
                    : 'Diet plans stay locked until purchased. Buy a plan to unlock your complete daily meal schedule instantly.'}
                </p>
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={openNewDiet}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Diet Plan
                </button>
              )}
            </div>

            <DietCustomizer
              status={getDietPlanStatus(null)}
              price={customDietPrice}
              isOwner={isOwner}
              freeWithPt={!isOwner && hasApprovedPtAccess(null)}
              userEmail={user.email}
              onRequestUnlock={handleRequestCustomDiet}
              onUpdatePrice={nextPrice => {
                const res = updateCustomDietPrice(nextPrice)
                if (res.ok) showMessage('ok', `Updated Custom Diet Plan price to ₹${nextPrice}.`)
                else showMessage('err', res.error || 'Could not update price.')
              }}
            />

            {isOwner && editingDietId !== null && (
              <form
                onSubmit={handleDietSubmit}
                className="bg-white/5 border border-yellow-500/40 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">
                    {editingDietId === 'new' ? 'Add New Diet Plan' : 'Edit Diet Plan'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingDietId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-xs text-gray-400 mb-1">Plan Name</label>
                    <input
                      required
                      value={dietForm.name}
                      onChange={e => setDietForm({ ...dietForm, name: e.target.value })}
                      placeholder="e.g. Keto Fat Loss Plan"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Goal</label>
                    <input
                      required
                      value={dietForm.goal}
                      onChange={e => setDietForm({ ...dietForm, goal: e.target.value })}
                      placeholder="Fat Loss / Muscle Gain"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Price (₹)</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={dietForm.price}
                      onChange={e => setDietForm({ ...dietForm, price: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Duration (days)</label>
                    <input
                      type="number"
                      min={1}
                      value={dietForm.durationDays}
                      onChange={e => setDietForm({ ...dietForm, durationDays: e.target.value })}
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                  <div className="lg:col-span-3">
                    <label className="block text-xs text-gray-400 mb-1">Daily Calories</label>
                    <input
                      value={dietForm.calories}
                      onChange={e => setDietForm({ ...dietForm, calories: e.target.value })}
                      placeholder="e.g. 2200 kcal/day"
                      className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Short Description</label>
                  <input
                    value={dietForm.desc}
                    onChange={e => setDietForm({ ...dietForm, desc: e.target.value })}
                    placeholder="Summary visible before purchase"
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Full Meal Schedule (one meal per line — locked until customer purchases)
                  </label>
                  <textarea
                    rows={5}
                    value={dietForm.meals}
                    onChange={e => setDietForm({ ...dietForm, meals: e.target.value })}
                    placeholder={'Breakfast: 3 eggs + oats\nLunch: Grilled chicken + brown rice'}
                    className="w-full px-3 py-2 bg-black/40 rounded border border-white/10 text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    {editingDietId === 'new' ? 'Create Diet Plan' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingDietId(null)}
                    className="px-5 py-2 border border-white/20 rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {dietPlans.map(plan => {
                const planStatus = getDietPlanStatus(plan.id)
                const unlocked = hasPurchasedDietPlan(plan.id)
                const buyersCount = dietPlanPurchases.filter(
                  p => p.dietPlanId === plan.id && p.status === 'Approved',
                ).length
                return (
                  <div
                    key={plan.id}
                    className={`bg-white/5 rounded-xl border p-5 flex flex-col ${
                      unlocked
                        ? 'border-green-500/40'
                        : planStatus === 'Pending'
                          ? 'border-amber-500/40'
                          : 'border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 font-semibold">
                          {plan.goal}
                        </span>
                        <h3 className="text-lg font-bold mt-2">{plan.name}</h3>
                      </div>
                      {isOwner ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-gray-300 shrink-0">
                          {buyersCount} unlocked
                        </span>
                      ) : unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-green-500/20 text-green-300 font-semibold shrink-0">
                          <Unlock className="w-3 h-3" />
                          Unlocked
                        </span>
                      ) : planStatus === 'Pending' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold shrink-0">
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-white/10 text-gray-300 font-semibold shrink-0">
                          <Lock className="w-3 h-3 text-yellow-500" />
                          Locked
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2 my-2">
                      <span className="text-2xl font-bold text-yellow-500">₹{plan.price}</span>
                      <span className="text-xs text-gray-400">
                        • {plan.durationDays} days • {plan.calories}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300 mb-4">{plan.desc}</p>

                    {unlocked ? (
                      <div className="flex-1 bg-black/30 rounded-lg border border-green-500/25 p-3.5 mb-4">
                        <div className="text-xs font-semibold text-green-300 mb-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Full Daily Meal Schedule
                        </div>
                        <ul className="space-y-1.5 text-xs text-gray-200">
                          {plan.meals.map((meal, idx) => (
                            <li key={idx} className="leading-relaxed">
                              • {meal}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="flex-1 relative rounded-lg border border-dashed border-white/20 bg-black/40 p-4 mb-4 flex flex-col items-center justify-center text-center min-h-[140px]">
                        <div className="w-10 h-10 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mb-2">
                          <Lock className="w-5 h-5 text-yellow-500" />
                        </div>
                        <div className="text-sm font-semibold text-gray-200">
                          Meal Schedule Locked
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          Buy this diet plan to unlock all {plan.meals.length} daily meals.
                        </p>
                      </div>
                    )}

                    {isOwner ? (
                      <div className="flex gap-2 mt-auto">
                        <button
                          type="button"
                          onClick={() => openEditDiet(plan)}
                          className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded text-sm flex items-center justify-center gap-1.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDiet(plan)}
                          className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm"
                          aria-label={`Delete ${plan.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : unlocked ? (
                      <div className="mt-auto text-center py-2 text-xs font-semibold text-green-300 bg-green-500/10 border border-green-500/30 rounded">
                        Approved & Unlocked
                      </div>
                    ) : planStatus === 'Pending' ? (
                      <button
                        type="button"
                        disabled
                        className="mt-auto w-full py-2.5 bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold rounded text-sm cursor-not-allowed"
                      >
                        Pending Owner Approval...
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuyDietPlan(plan)}
                        className="mt-auto w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <Unlock className="w-4 h-4" />
                        {planStatus === 'Rejected'
                          ? `Request Again — ₹${plan.price}`
                          : `Buy Diet Plan — ₹${plan.price}`}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {isOwner && (
              <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 font-bold text-sm flex flex-wrap items-center justify-between gap-2">
                  <span>Diet Plan Requests & Purchases (Owner Approval)</span>
                  <span className="text-xs font-normal text-gray-400">
                    {dietPlanPurchases.filter(p => p.status === 'Pending').length} pending •{' '}
                    {dietPlanPurchases.filter(p => p.status === 'Approved').length} approved
                  </span>
                </div>
                {dietPlanPurchases.length === 0 ? (
                  <div className="p-6 text-sm text-gray-400 text-center">
                    No diet plan requests yet. When a customer requests a plan or the Custom Diet Plan, approve it here to unlock it for them.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/5 text-gray-400">
                        <tr>
                          <th className="px-4 py-2.5">Customer</th>
                          <th className="px-4 py-2.5">Diet Plan</th>
                          <th className="px-4 py-2.5">Price</th>
                          <th className="px-4 py-2.5">Requested On</th>
                          <th className="px-4 py-2.5">Status</th>
                          <th className="px-4 py-2.5 text-right">Permission</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {dietPlanPurchases.map(p => (
                          <tr key={p.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium">{p.memberName}</div>
                              <div className="text-xs text-gray-400">{p.memberEmail}</div>
                            </td>
                            <td className="px-4 py-3 text-yellow-500 font-medium">
                              {p.dietPlanName}
                            </td>
                            <td className="px-4 py-3 font-semibold">₹{p.pricePaid}</td>
                            <td className="px-4 py-3 text-gray-400">{p.purchasedAt}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                  p.status === 'Approved'
                                    ? 'bg-green-500/20 text-green-300'
                                    : p.status === 'Rejected'
                                      ? 'bg-red-500/20 text-red-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex gap-2">
                                {p.status !== 'Approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = updateDietPurchaseStatus(p.id, 'Approved')
                                      if (res.ok) showMessage('ok', `Approved & unlocked ${p.dietPlanName} for ${p.memberName}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="px-2.5 py-1 bg-green-500 hover:bg-green-400 text-black font-semibold rounded text-xs"
                                  >
                                    Approve & Unlock
                                  </button>
                                )}
                                {p.status === 'Approved' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = updateDietPurchaseStatus(p.id, 'Rejected')
                                      if (res.ok) showMessage('ok', `Locked ${p.dietPlanName} for ${p.memberName}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-gray-200 rounded text-xs"
                                  >
                                    Lock
                                  </button>
                                )}
                                {p.status === 'Pending' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = updateDietPurchaseStatus(p.id, 'Rejected')
                                      if (res.ok) showMessage('ok', `Rejected request from ${p.memberName}.`)
                                      else showMessage('err', res.error || 'Action denied.')
                                    }}
                                    className="px-2.5 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded text-xs"
                                  >
                                    Reject
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {active === 'attendance' && (
          <div>
            {isOwner ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold">Trainer Attendance & Customer Alerts</h1>
                    <p className="text-gray-400 text-sm mt-1">
                      Mark daily attendance for trainers and send customer attendance or fees alerts.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleNotifyAbsent()}
                      className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black font-semibold rounded text-sm flex items-center gap-2"
                    >
                      <UserX className="w-4 h-4" />
                      Send Attendance Alerts ({absentMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNotifyFees()}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded text-sm flex items-center gap-2"
                    >
                      <CreditCard className="w-4 h-4" />
                      Send Fees Alerts ({pendingFeeMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNotifyExpiry()}
                      className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white font-semibold rounded text-sm flex items-center gap-2"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Send Expiry Alerts ({expiringMembers.length})
                    </button>
                  </div>
                </div>

                {(() => {
                  const dateRecords = trainerAttendance.filter(r => r.date === attendanceDate)
                  const getStatus = (trainerId: number) =>
                    dateRecords.find(r => r.trainerId === trainerId)?.status
                  const presentCount = trainers.filter(t => getStatus(t.id) === 'Present').length
                  const absentTrainerCount = trainers.filter(t => getStatus(t.id) === 'Absent').length
                  const halfDayCount = trainers.filter(t => getStatus(t.id) === 'Half Day').length
                  const leaveCount = trainers.filter(t => getStatus(t.id) === 'Leave').length
                  const unmarkedCount = trainers.filter(t => !getStatus(t.id)).length
                  const statuses: TrainerAttendanceStatus[] = ['Present', 'Absent', 'Half Day', 'Leave']

                  return (
                    <>
                      <div className="bg-white/5 rounded-xl border border-white/10 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="text-sm text-gray-300 font-medium">Select Date:</label>
                            <input
                              type="date"
                              value={attendanceDate}
                              onChange={e => setAttendanceDate(e.target.value)}
                              className="px-3 py-1.5 bg-black/40 border border-white/15 rounded text-sm"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleMarkAllTrainersPresent}
                            className="px-4 py-2 bg-green-500 hover:bg-green-400 text-black font-semibold rounded text-sm flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Mark All Present
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-5 text-xs font-medium">
                          <span className="px-2.5 py-1 rounded bg-green-500/15 text-green-300 border border-green-500/30">
                            Present: {presentCount}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 border border-red-500/30">
                            Absent: {absentTrainerCount}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Half Day: {halfDayCount}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                            Leave: {leaveCount}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-white/10 text-gray-300">
                            Unmarked: {unmarkedCount}
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-white/5 text-gray-400">
                              <tr>
                                <th className="px-4 py-3">Trainer</th>
                                <th className="px-4 py-3">Status ({attendanceDate})</th>
                                <th className="px-4 py-3 text-right">Mark Attendance</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                              {trainers.map(t => {
                                const current = getStatus(t.id)
                                return (
                                  <tr key={t.id}>
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-3">
                                        <img
                                          src={t.img}
                                          alt={t.name}
                                          className="w-9 h-9 rounded-full object-cover border border-white/10"
                                        />
                                        <div>
                                          <div className="font-semibold">{t.name}</div>
                                          <div className="text-xs text-yellow-500">{t.spec}</div>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3">
                                      {current ? (
                                        <span
                                          className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                                            current === 'Present'
                                              ? 'bg-green-500/20 text-green-300'
                                              : current === 'Absent'
                                                ? 'bg-red-500/20 text-red-300'
                                                : current === 'Half Day'
                                                  ? 'bg-amber-500/20 text-amber-300'
                                                  : 'bg-blue-500/20 text-blue-300'
                                          }`}
                                        >
                                          {current}
                                        </span>
                                      ) : (
                                        <span className="text-xs text-gray-500">Not marked</span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                                        {statuses.map(st => {
                                          const activeBtn = current === st
                                          const style =
                                            st === 'Present'
                                              ? activeBtn
                                                ? 'bg-green-500 text-black font-semibold'
                                                : 'bg-green-500/15 text-green-300 hover:bg-green-500/30 border border-green-500/30'
                                              : st === 'Absent'
                                                ? activeBtn
                                                  ? 'bg-red-500 text-black font-semibold'
                                                  : 'bg-red-500/15 text-red-300 hover:bg-red-500/30 border border-red-500/30'
                                                : st === 'Half Day'
                                                  ? activeBtn
                                                    ? 'bg-amber-500 text-black font-semibold'
                                                    : 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30'
                                                  : activeBtn
                                                    ? 'bg-blue-500 text-black font-semibold'
                                                    : 'bg-blue-500/15 text-blue-300 hover:bg-blue-500/30 border border-blue-500/30'
                                          return (
                                            <button
                                              key={st}
                                              type="button"
                                              onClick={() => handleMarkTrainer(t.id, t.name, st)}
                                              className={`px-2.5 py-1 rounded text-xs transition-colors ${style}`}
                                            >
                                              {st}
                                            </button>
                                          )
                                        })}
                                      </div>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                        <div className="px-4 py-3 border-b border-white/10 font-bold text-sm">
                          Trainer Attendance History
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-white/5 text-gray-400">
                              <tr>
                                <th className="px-4 py-2.5">Date</th>
                                <th className="px-4 py-2.5">Trainer</th>
                                <th className="px-4 py-2.5">Status</th>
                                <th className="px-4 py-2.5">Marked At</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                              {trainerAttendance.length === 0 ? (
                                <tr>
                                  <td colSpan={4} className="px-4 py-4 text-gray-400 text-center">
                                    No trainer attendance records yet.
                                  </td>
                                </tr>
                              ) : (
                                trainerAttendance.slice(0, 20).map((rec, i) => (
                                  <tr key={`${rec.trainerId}-${rec.date}-${i}`}>
                                    <td className="px-4 py-2.5">{rec.date}</td>
                                    <td className="px-4 py-2.5 font-medium">{rec.trainerName}</td>
                                    <td className="px-4 py-2.5">
                                      <span
                                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                                          rec.status === 'Present'
                                            ? 'bg-green-500/20 text-green-300'
                                            : rec.status === 'Absent'
                                              ? 'bg-red-500/20 text-red-300'
                                              : rec.status === 'Half Day'
                                                ? 'bg-amber-500/20 text-amber-300'
                                                : 'bg-blue-500/20 text-blue-300'
                                        }`}
                                      >
                                        {rec.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2.5 text-gray-400">{rec.markedAt}</td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )
                })()}
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="text-2xl font-bold">Attendance</h1>
                    <p className="text-gray-400 text-sm mt-1">
                      Total check-ins recorded: {attendance.length}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckIn}
                    className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded text-sm hover:bg-yellow-400"
                  >
                    Check In Today
                  </button>
                </div>
                <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/5 text-gray-400">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Activity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {attendance.map((rec, i) => (
                        <tr key={`${rec.date}-${i}`}>
                          <td className="px-4 py-3">{rec.date}</td>
                          <td className="px-4 py-3 text-gray-300">{rec.time}</td>
                          <td className="px-4 py-3 text-yellow-500">{rec.activity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {active === 'payments' && (
          <div>
            <h1 className="text-2xl font-bold mb-1">Payments & Invoices</h1>
            <p className="text-gray-400 text-sm mb-6">Recent billing activity for your account.</p>
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/5 text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    { id: 'INV-2026-12', date: '2026-12-15', plan: currentPlan?.name || 'PREMIUM', amount: currentPlan?.price || 2999, status: 'Paid' },
                    { id: 'INV-2026-11', date: '2026-11-15', plan: currentPlan?.name || 'PREMIUM', amount: currentPlan?.price || 2999, status: 'Paid' },
                    { id: 'INV-2026-10', date: '2026-10-15', plan: currentPlan?.name || 'PREMIUM', amount: currentPlan?.price || 2999, status: 'Paid' },
                  ].map(inv => (
                    <tr key={inv.id}>
                      <td className="px-4 py-3 font-mono text-xs">{inv.id}</td>
                      <td className="px-4 py-3 text-gray-300">{inv.date}</td>
                      <td className="px-4 py-3">{inv.plan}</td>
                      <td className="px-4 py-3 font-semibold">₹{inv.amount}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-300">
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === 'notifications' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold">Notifications</h1>
                <p className="text-gray-400 text-sm mt-1">
                  {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNotifyAbsent()}
                      className="px-3.5 py-2 bg-orange-500 hover:bg-orange-400 text-black font-semibold rounded text-sm flex items-center gap-1.5"
                    >
                      <UserX className="w-4 h-4" />
                      Send Attendance Alerts ({absentMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNotifyFees()}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded text-sm flex items-center gap-1.5"
                    >
                      <CreditCard className="w-4 h-4" />
                      Send Fees Alerts ({pendingFeeMembers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNotifyExpiry()}
                      className="px-3.5 py-2 bg-rose-500 hover:bg-rose-400 text-white font-semibold rounded text-sm flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Send Expiry Alerts ({expiringMembers.length})
                    </button>
                  </>
                )}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="px-4 py-2 border border-white/20 hover:border-yellow-500 rounded text-sm"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-3">
              {visibleNotifications.map(n => (
                <div
                  key={n.id}
                  className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                    n.category === 'expiry'
                      ? n.read
                        ? 'bg-white/5 border-rose-500/20'
                        : 'bg-rose-500/10 border-rose-500/40'
                      : n.category === 'fees'
                        ? n.read
                          ? 'bg-white/5 border-amber-500/20'
                          : 'bg-amber-500/10 border-amber-500/40'
                        : n.category === 'absence'
                          ? n.read
                            ? 'bg-white/5 border-orange-500/20'
                            : 'bg-orange-500/10 border-orange-500/40'
                          : n.read
                            ? 'bg-white/5 border-white/10'
                            : 'bg-yellow-500/10 border-yellow-500/40'
                  }`}
                >
                  <div>
                    <div className="font-semibold flex flex-wrap items-center gap-2">
                      {n.title}
                      {n.category === 'expiry' && (
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-rose-500 text-white font-bold">
                          Expiry
                        </span>
                      )}
                      {n.category === 'fees' && (
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-amber-500 text-black font-bold">
                          Fees
                        </span>
                      )}
                      {n.category === 'absence' && (
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-orange-500 text-black font-bold">
                          Absence
                        </span>
                      )}
                      {!n.read && <span className="w-2 h-2 rounded-full bg-yellow-500" />}
                    </div>
                    <p className="text-sm text-gray-300 mt-1">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {n.time}
                      {n.recipientEmail && isOwner ? ` • To: ${n.recipientEmail}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {isOwner && (() => {
                      const waPhone = getMemberPhone(n.recipientEmail)
                      const waUrl = buildWhatsAppUrl(
                        waPhone,
                        `*${n.title}*\n${n.message}\n\n— IRONVAULT Fitness`,
                      )
                      return waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-green-500 hover:bg-green-400 text-black font-semibold rounded text-xs inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Send on WhatsApp
                        </a>
                      ) : null
                    })()}
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="text-xs text-yellow-500 hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
