import { useEffect, useState } from 'react'
import { Activity, Clock, Droplets, Flame, Lock, Scale, Sparkles, Unlock, Utensils } from 'lucide-react'
import type { DietPurchaseStatus } from '../context/GymContext'

type Gender = 'male' | 'female'
type Goal = 'fat_loss' | 'muscle_gain' | 'maintenance'
type FoodPref = 'veg' | 'non_veg' | 'eggetarian' | 'vegan'
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'athlete'

interface CustomizerProfile {
  heightCm: number
  weightKg: number
  age: number
  gender: Gender
  activity: ActivityLevel
  goal: Goal
  foodPref: FoodPref
}

const STORAGE_KEY = 'ironvault_diet_customizer_profile'
const CUSTOM_META_KEY = 'ironvault_custom_diet_meta'

interface CustomDietMeta {
  name: string
  badge: string
  durationDays: number
  desc: string
}

const defaultCustomMeta: CustomDietMeta = {
  name: 'Personalized Diet Plan Customizer',
  badge: 'Custom Plan',
  durationDays: 30,
  desc: 'Enter your height, weight, age, activity level, goal, and food preference to calculate calories, macros, and a custom daily meal plan.',
}

const ACTIVITY_FACTORS: Record<ActivityLevel, { label: string; mult: number }> = {
  sedentary: { label: 'Sedentary (desk job, little exercise)', mult: 1.2 },
  light: { label: 'Lightly Active (1–3 workouts/week)', mult: 1.375 },
  moderate: { label: 'Moderately Active (3–5 workouts/week)', mult: 1.55 },
  very: { label: 'Very Active (6–7 workouts/week)', mult: 1.725 },
  athlete: { label: 'Athlete (twice-daily training)', mult: 1.9 },
}

const GOAL_META: Record<Goal, { label: string; calDelta: number; proteinPerKg: number; fatPct: number }> = {
  fat_loss: { label: 'Fat Loss', calDelta: -450, proteinPerKg: 2.0, fatPct: 0.25 },
  maintenance: { label: 'Maintenance', calDelta: 0, proteinPerKg: 1.6, fatPct: 0.28 },
  muscle_gain: { label: 'Muscle Gain', calDelta: 350, proteinPerKg: 2.0, fatPct: 0.25 },
}

function getBmiCategory(bmi: number) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-300 bg-blue-500/15 border-blue-500/30' }
  if (bmi < 25) return { label: 'Normal', color: 'text-green-300 bg-green-500/15 border-green-500/30' }
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' }
  return { label: 'Obese', color: 'text-rose-300 bg-rose-500/15 border-rose-500/30' }
}

function buildMealPlan(pref: FoodPref, targetCalories: number, proteinG: number, carbsG: number) {
  const scale = Math.max(0.75, Math.min(1.45, targetCalories / 2000))
  const g = (base: number) => Math.round((base * scale) / 5) * 5

  const byPref: Record<FoodPref, { slot: string; meal: string }[]> = {
    veg: [
      { slot: 'Breakfast', meal: `${g(50)}g oats with milk, 1 banana & ${g(15)}g mixed nuts` },
      { slot: 'Mid-Morning', meal: `Low-fat paneer cubes (${g(60)}g) or roasted chana (${g(35)}g) + green tea` },
      { slot: 'Lunch', meal: `Grilled paneer (${g(140)}g), ${g(120)}g cooked brown rice, 1 bowl dal & salad` },
      { slot: 'Evening Snack', meal: `Greek yogurt / curd (${g(150)}g) + 1 apple or sprouts chaat` },
      { slot: 'Dinner', meal: `Tofu/soya chunks (${g(100)}g) stir-fry with ${g(2)} chapati & sautéed greens` },
    ],
    non_veg: [
      { slot: 'Breakfast', meal: `3 egg whites + 1 whole egg, ${g(50)}g oats & 1 seasonal fruit` },
      { slot: 'Mid-Morning', meal: `Whey protein scoop or ${g(120)}g curd + 10 almonds` },
      { slot: 'Lunch', meal: `Grilled chicken breast (${g(160)}g), ${g(140)}g cooked rice & cucumber salad` },
      { slot: 'Evening Snack', meal: `Boiled eggs (2) or roasted makhana (${g(30)}g) + black coffee` },
      { slot: 'Dinner', meal: `Baked fish / lean chicken (${g(150)}g) with roasted broccoli & sweet potato (${g(120)}g)` },
    ],
    eggetarian: [
      { slot: 'Breakfast', meal: `4-egg omelette (2 whole + 2 whites) with 2 whole-wheat toasts & veggies` },
      { slot: 'Mid-Morning', meal: `Greek yogurt (${g(150)}g) with berries & ${g(12)}g chia/flax seeds` },
      { slot: 'Lunch', meal: `Egg curry (2 eggs) + paneer (${g(80)}g), ${g(130)}g brown rice & salad` },
      { slot: 'Evening Snack', meal: `Boiled egg whites (3) + 1 banana & green tea` },
      { slot: 'Dinner', meal: `Scrambled eggs / soya bhurji (${g(100)}g), 2 chapatis & sautéed vegetables` },
    ],
    vegan: [
      { slot: 'Breakfast', meal: `${g(60)}g oats with soy/almond milk, ${g(20)}g peanut butter & banana` },
      { slot: 'Mid-Morning', meal: `Moong sprouts chaat (${g(100)}g) + handful of pumpkin seeds` },
      { slot: 'Lunch', meal: `Tofu (${g(160)}g), quinoa/brown rice (${g(140)}g), chickpea curry & salad` },
      { slot: 'Evening Snack', meal: `Plant protein shake + 1 apple & ${g(12)}g almonds` },
      { slot: 'Dinner', meal: `Edamame / soya chunks (${g(110)}g) bowl with mixed veggies & sweet potato (${g(120)}g)` },
    ],
  }

  return {
    meals: byPref[pref],
    summary: `Tailored for ~${targetCalories} kcal/day • ${proteinG}g protein • ${carbsG}g carbs`,
  }
}

export default function DietCustomizer({
  status,
  price,
  isOwner,
  freeWithPt = false,
  userEmail,
  onRequestUnlock,
  onUpdatePrice,
}: {
  status: DietPurchaseStatus | 'None'
  price: number
  isOwner: boolean
  freeWithPt?: boolean
  userEmail?: string
  onRequestUnlock: () => void
  onUpdatePrice: (nextPrice: number) => void
}) {
  const storageKey = userEmail ? `${STORAGE_KEY}_${userEmail.toLowerCase()}` : STORAGE_KEY
  const lockedKey = `${storageKey}_locked`
  const [freeSubmitted, setFreeSubmitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(lockedKey) === 'true'
    } catch {
      return false
    }
  })
  const unlocked = isOwner || (freeWithPt ? freeSubmitted : status === 'Approved')
  const detailsLocked = !isOwner && (freeWithPt ? freeSubmitted : status === 'Pending' || status === 'Approved')
  const [priceDraft, setPriceDraft] = useState(String(price))
  const [editingPlan, setEditingPlan] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [meta, setMeta] = useState<CustomDietMeta>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_META_KEY)
      if (saved) return { ...defaultCustomMeta, ...(JSON.parse(saved) as Partial<CustomDietMeta>) }
    } catch {
      // ignore storage errors
    }
    return defaultCustomMeta
  })
  const [metaDraft, setMetaDraft] = useState<CustomDietMeta>(meta)
  const [profile, setProfile] = useState<CustomizerProfile>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) return JSON.parse(saved) as CustomizerProfile
    } catch {
      // ignore storage errors
    }
    return {
      heightCm: 172,
      weightKg: 72,
      age: 26,
      gender: 'male',
      activity: 'moderate',
      goal: 'fat_loss',
      foodPref: 'non_veg',
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(profile))
    } catch {
      // ignore storage errors
    }
  }, [profile, storageKey])

  const heightM = Math.max(1, profile.heightCm) / 100
  const bmi = profile.weightKg / (heightM * heightM)
  const bmiMeta = getBmiCategory(bmi)

  // Mifflin-St Jeor BMR formula
  const bmr =
    profile.gender === 'male'
      ? 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + 5
      : 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age - 161

  const tdee = Math.round(bmr * ACTIVITY_FACTORS[profile.activity].mult)
  const goalInfo = GOAL_META[profile.goal]
  const targetCalories = Math.max(1200, tdee + goalInfo.calDelta)
  const proteinG = Math.round(profile.weightKg * goalInfo.proteinPerKg)
  const fatsG = Math.round((targetCalories * goalInfo.fatPct) / 9)
  const carbsG = Math.max(50, Math.round((targetCalories - proteinG * 4 - fatsG * 9) / 4))
  const waterLiters = (profile.weightKg * 0.035).toFixed(1)

  const plan = buildMealPlan(profile.foodPref, targetCalories, proteinG, carbsG)

  return (
    <div id="custom-diet-plan" className="bg-white/5 rounded-xl border border-yellow-500/30 p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 font-semibold">
            {meta.badge}
          </span>
          <h2 className="text-xl font-bold flex items-center gap-2 mt-2">
            <Sparkles className="w-5 h-5 text-yellow-500 shrink-0" />
            {meta.name}
          </h2>
          <p className="text-gray-400 text-sm mt-1">{meta.desc}</p>
          <div className="flex flex-wrap items-baseline gap-2 mt-3">
            {freeWithPt && !isOwner ? (
              <>
                <span className="text-lg text-gray-500 line-through">₹{price}</span>
                <span className="text-3xl font-bold text-green-400">FREE</span>
                <span className="text-xs text-green-300/90">
                  • Included free with your Personal Trainer plan
                </span>
              </>
            ) : (
              <>
                <span className="text-3xl font-bold text-yellow-500">₹{price}</span>
                <span className="text-xs text-gray-400">
                  • {meta.durationDays} days • Tailored macros & meals • Free for PT members
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isOwner && (
            <button
              type="button"
              onClick={() => {
                setMetaDraft(meta)
                setPriceDraft(String(price))
                setEditingPlan(prev => !prev)
              }}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-gray-100 rounded text-xs font-semibold border border-white/15"
            >
              {editingPlan ? 'Close Editor' : 'Edit Custom Plan'}
            </button>
          )}
          {isOwner ? (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-green-500/20 text-green-300 font-semibold border border-green-500/30">
              <Unlock className="w-3.5 h-3.5" />
              Owner Full Access
            </span>
          ) : freeWithPt ? (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-green-500/20 text-green-300 font-semibold border border-green-500/30">
              <Unlock className="w-3.5 h-3.5" />
              Free with PT Plan
            </span>
          ) : status === 'Approved' ? (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-green-500/20 text-green-300 font-semibold border border-green-500/30">
              <Unlock className="w-3.5 h-3.5" />
              Approved & Unlocked
            </span>
          ) : status === 'Pending' ? (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
              <Clock className="w-3.5 h-3.5" />
              Pending Owner Approval
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-white/10 text-gray-300 font-semibold border border-white/15">
              <Lock className="w-3.5 h-3.5 text-yellow-500" />
              Locked — Requires Owner Approval
            </span>
          )}
        </div>
      </div>

      {isOwner && editingPlan && (
        <form
          onSubmit={e => {
            e.preventDefault()
            const nextMeta: CustomDietMeta = {
              name: metaDraft.name.trim() || defaultCustomMeta.name,
              badge: metaDraft.badge.trim() || defaultCustomMeta.badge,
              durationDays: Math.max(1, Number(metaDraft.durationDays) || 30),
              desc: metaDraft.desc.trim() || defaultCustomMeta.desc,
            }
            setMeta(nextMeta)
            try {
              localStorage.setItem(CUSTOM_META_KEY, JSON.stringify(nextMeta))
            } catch {
              // ignore storage errors
            }
            const nextPrice = Math.max(1, Math.round(Number(priceDraft) || price))
            onUpdatePrice(nextPrice)
            setEditingPlan(false)
          }}
          className="bg-black/40 border border-yellow-500/40 rounded-xl p-4 space-y-3"
        >
          <div className="font-semibold text-sm text-yellow-400">
            Edit Custom Diet Plan Details
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Plan Name</label>
              <input
                required
                value={metaDraft.name}
                onChange={e => setMetaDraft({ ...metaDraft, name: e.target.value })}
                className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Badge Label</label>
              <input
                value={metaDraft.badge}
                onChange={e => setMetaDraft({ ...metaDraft, badge: e.target.value })}
                className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Price (₹)</label>
              <input
                required
                type="number"
                min={1}
                value={priceDraft}
                onChange={e => setPriceDraft(e.target.value)}
                className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded text-sm"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Duration (days)</label>
              <input
                type="number"
                min={1}
                value={metaDraft.durationDays}
                onChange={e =>
                  setMetaDraft({ ...metaDraft, durationDays: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-gray-400 mb-1">Description</label>
              <input
                value={metaDraft.desc}
                onChange={e => setMetaDraft({ ...metaDraft, desc: e.target.value })}
                className="w-full px-3 py-2 bg-black/50 border border-white/15 rounded text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-xs"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditingPlan(false)}
              className="px-4 py-2 border border-white/20 rounded text-xs text-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {detailsLocked && (
        <div className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/15 text-xs text-gray-300 flex items-center gap-2">
          <Lock className="w-4 h-4 text-yellow-500 shrink-0" />
          <span>
            <strong>Details Locked:</strong> You have already submitted this custom diet plan. Your height, weight, and preferences can no longer be changed.
          </span>
        </div>
      )}

      <div className={`grid sm:grid-cols-2 lg:grid-cols-4 gap-4 ${detailsLocked ? 'opacity-70' : ''}`}>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Height (cm)</label>
          <input
            type="number"
            min={100}
            max={250}
            disabled={detailsLocked}
            value={profile.heightCm}
            onChange={e => setProfile({ ...profile, heightCm: Math.max(100, Number(e.target.value) || 100) })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
          <input
            type="number"
            min={30}
            max={250}
            disabled={detailsLocked}
            value={profile.weightKg}
            onChange={e => setProfile({ ...profile, weightKg: Math.max(30, Number(e.target.value) || 30) })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Age (years)</label>
          <input
            type="number"
            min={13}
            max={95}
            disabled={detailsLocked}
            value={profile.age}
            onChange={e => setProfile({ ...profile, age: Math.max(13, Number(e.target.value) || 13) })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Gender</label>
          <select
            disabled={detailsLocked}
            value={profile.gender}
            onChange={e => setProfile({ ...profile, gender: e.target.value as Gender })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">Activity Level</label>
          <select
            disabled={detailsLocked}
            value={profile.activity}
            onChange={e => setProfile({ ...profile, activity: e.target.value as ActivityLevel })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          >
            {Object.entries(ACTIVITY_FACTORS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Goal</label>
          <select
            disabled={detailsLocked}
            value={profile.goal}
            onChange={e => setProfile({ ...profile, goal: e.target.value as Goal })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          >
            <option value="fat_loss">Fat Loss</option>
            <option value="maintenance">Maintenance</option>
            <option value="muscle_gain">Muscle Gain</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Food Preference</label>
          <select
            disabled={detailsLocked}
            value={profile.foodPref}
            onChange={e => setProfile({ ...profile, foodPref: e.target.value as FoodPref })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm disabled:cursor-not-allowed"
          >
            <option value="veg">Vegetarian</option>
            <option value="non_veg">Non-Vegetarian</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="vegan">Vegan</option>
          </select>
        </div>
      </div>

      {/* Live calculated metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-black/30 rounded-lg border border-white/10 p-3.5">
          <div className="text-[11px] text-gray-400 flex items-center gap-1">
            <Scale className="w-3.5 h-3.5 text-yellow-500" />
            BMI
          </div>
          <div className="text-xl font-bold mt-1">{bmi.toFixed(1)}</div>
          <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded border font-semibold ${bmiMeta.color}`}>
            {bmiMeta.label}
          </span>
        </div>
        <div className="bg-black/30 rounded-lg border border-white/10 p-3.5">
          <div className="text-[11px] text-gray-400 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-yellow-500" />
            BMR / TDEE
          </div>
          <div className="text-xl font-bold mt-1">{Math.round(bmr)}</div>
          <div className="text-[11px] text-gray-400 mt-1">TDEE: {tdee} kcal</div>
        </div>
        <div className="bg-yellow-500/10 rounded-lg border border-yellow-500/30 p-3.5">
          <div className="text-[11px] text-yellow-300 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            Target Calories
          </div>
          <div className="text-xl font-bold text-yellow-400 mt-1">{targetCalories}</div>
          <div className="text-[11px] text-yellow-200/70 mt-1">kcal / day ({goalInfo.label})</div>
        </div>
        <div className="bg-black/30 rounded-lg border border-white/10 p-3.5">
          <div className="text-[11px] text-gray-400">Daily Macros</div>
          <div className="text-xs font-semibold mt-1.5 space-y-0.5">
            <div className="text-green-300">Protein: {proteinG}g</div>
            <div className="text-blue-300">Carbs: {carbsG}g</div>
            <div className="text-amber-300">Fats: {fatsG}g</div>
          </div>
        </div>
        <div className="bg-black/30 rounded-lg border border-white/10 p-3.5">
          <div className="text-[11px] text-gray-400 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
            Water Intake
          </div>
          <div className="text-xl font-bold text-cyan-300 mt-1">{waterLiters} L</div>
          <div className="text-[11px] text-gray-400 mt-1">per day</div>
        </div>
      </div>

      {/* Custom Meal Plan (locked until purchased) */}
      {unlocked ? (
        <div className="bg-black/30 rounded-xl border border-green-500/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-bold text-green-300 flex items-center gap-2">
              <Utensils className="w-4 h-4" />
              Your Custom Daily Meal Plan
            </h3>
            <span className="text-xs text-gray-400">{plan.summary}</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {plan.meals.map(item => (
              <div
                key={item.slot}
                className="p-3.5 rounded-lg bg-white/5 border border-white/10"
              >
                <div className="text-[11px] uppercase tracking-wider text-yellow-500 font-bold mb-1">
                  {item.slot}
                </div>
                <p className="text-sm text-gray-200 leading-relaxed">{item.meal}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-amber-500/40 bg-black/40 p-6 flex flex-col items-center justify-center text-center">
          <div className="w-11 h-11 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-2">
            {!freeWithPt && status === 'Pending' ? (
              <Clock className="w-5 h-5 text-amber-400" />
            ) : freeWithPt ? (
              <Unlock className="w-5 h-5 text-green-400" />
            ) : (
              <Lock className="w-5 h-5 text-amber-400" />
            )}
          </div>
          <div className="font-bold text-gray-100">
            {freeWithPt
              ? 'Ready to Generate Your FREE Diet Plan'
              : status === 'Pending'
                ? 'Waiting for Owner Permission'
                : 'Custom Meal Plan is Locked'}
          </div>
          <p className="text-xs text-gray-400 max-w-md mt-1 mb-4">
            {freeWithPt
              ? 'Check your height, weight, age, goal, and food preference above. Once you confirm and generate your diet plan, your details will be permanently locked.'
              : status === 'Pending'
                ? `Your request for the Custom Personalized Diet Plan (₹${price}) has been sent to the gym owner. It will unlock as soon as the owner approves it.`
                : `Your BMI, calorie, and macro preview above is ready. Purchase this custom plan (₹${price}) — it unlocks once approved by the gym owner.`}
          </p>
          {!freeWithPt && status === 'Pending' ? (
            <button
              type="button"
              disabled
              className="px-5 py-2.5 bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold rounded text-sm cursor-not-allowed"
            >
              Pending Owner Approval...
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              className={`px-5 py-2.5 font-semibold rounded text-sm inline-flex items-center gap-2 transition-colors ${
                freeWithPt
                  ? 'bg-green-500 hover:bg-green-400 text-black'
                  : 'bg-yellow-500 hover:bg-yellow-400 text-black'
              }`}
            >
              <Unlock className="w-4 h-4" />
              {freeWithPt
                ? 'Confirm & Generate Free Diet Plan'
                : status === 'Rejected'
                  ? `Review & Request Again — ₹${price}`
                  : `Buy Custom Plan — ₹${price}`}
            </button>
          )}
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#121212] border border-yellow-500/40 rounded-xl p-6 space-y-4 shadow-2xl">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Lock className="w-5 h-5 text-yellow-500" />
                Confirm Your Diet Plan Details
              </h3>
              <p className="text-xs text-amber-300 mt-1.5 bg-amber-500/10 border border-amber-500/30 rounded px-3 py-2">
                Important: Once you confirm and purchase this plan, you will <strong>not be able to edit</strong> your height, weight, age, goal, or food preference.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-lg p-3.5 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-400">Height</span>
                <span className="font-semibold">{profile.heightCm} cm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Weight</span>
                <span className="font-semibold">{profile.weightKg} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Age / Gender</span>
                <span className="font-semibold capitalize">
                  {profile.age} yrs • {profile.gender}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Activity</span>
                <span className="font-semibold capitalize">{profile.activity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Goal</span>
                <span className="font-semibold">{goalInfo.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Food Preference</span>
                <span className="font-semibold capitalize">
                  {profile.foodPref.replace('_', '-')}
                </span>
              </div>
              <div className="flex justify-between pt-2 mt-2 border-t border-white/10">
                <span className="text-gray-400">BMI / Target Calories</span>
                <span className="font-bold text-yellow-400">
                  {bmi.toFixed(1)} • {targetCalories} kcal/day
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Plan Price</span>
                <span className={`font-bold ${freeWithPt ? 'text-green-400' : 'text-yellow-500'}`}>
                  {freeWithPt ? 'FREE (Included with PT)' : `₹${price}`}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 border border-white/20 hover:bg-white/10 rounded text-sm font-medium"
              >
                Go Back & Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirm(false)
                  if (freeWithPt) {
                    setFreeSubmitted(true)
                    try {
                      localStorage.setItem(lockedKey, 'true')
                    } catch {
                      // ignore storage errors
                    }
                  } else {
                    onRequestUnlock()
                  }
                }}
                className="flex-1 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded text-sm"
              >
                Confirm & Lock Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
