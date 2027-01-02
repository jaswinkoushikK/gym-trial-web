import { useEffect, useState } from 'react'
import { Activity, Droplets, Flame, Lock, Scale, Sparkles, Utensils } from 'lucide-react'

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
  unlocked,
  userEmail,
}: {
  unlocked: boolean
  userEmail?: string
}) {
  const storageKey = userEmail ? `${STORAGE_KEY}_${userEmail.toLowerCase()}` : STORAGE_KEY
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
    <div className="bg-white/5 rounded-xl border border-yellow-500/30 p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            Personalized Diet Plan Customizer
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Enter your height, weight, age, activity level, goal, and food preference to calculate calories, macros, and a custom daily meal plan.
          </p>
        </div>
        {!unlocked && (
          <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-white/10 text-amber-300 font-semibold border border-amber-500/30">
            <Lock className="w-3.5 h-3.5" />
            Locked — Buy any Diet Plan to unlock
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Height (cm)</label>
          <input
            type="number"
            min={100}
            max={250}
            value={profile.heightCm}
            onChange={e => setProfile({ ...profile, heightCm: Math.max(100, Number(e.target.value) || 100) })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
          <input
            type="number"
            min={30}
            max={250}
            value={profile.weightKg}
            onChange={e => setProfile({ ...profile, weightKg: Math.max(30, Number(e.target.value) || 30) })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Age (years)</label>
          <input
            type="number"
            min={13}
            max={95}
            value={profile.age}
            onChange={e => setProfile({ ...profile, age: Math.max(13, Number(e.target.value) || 13) })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Gender</label>
          <select
            value={profile.gender}
            onChange={e => setProfile({ ...profile, gender: e.target.value as Gender })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">Activity Level</label>
          <select
            value={profile.activity}
            onChange={e => setProfile({ ...profile, activity: e.target.value as ActivityLevel })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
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
            value={profile.goal}
            onChange={e => setProfile({ ...profile, goal: e.target.value as Goal })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
          >
            <option value="fat_loss">Fat Loss</option>
            <option value="maintenance">Maintenance</option>
            <option value="muscle_gain">Muscle Gain</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Food Preference</label>
          <select
            value={profile.foodPref}
            onChange={e => setProfile({ ...profile, foodPref: e.target.value as FoodPref })}
            className="w-full px-3 py-2 bg-black/40 border border-white/15 rounded text-sm"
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
            <Lock className="w-5 h-5 text-amber-400" />
          </div>
          <div className="font-bold text-gray-100">Custom Meal Plan is Locked</div>
          <p className="text-xs text-gray-400 max-w-md mt-1">
            Your BMI, calorie, and macro preview above is ready — purchase any Diet Plan below to unlock your full personalized daily meal plan with portions scaled to {targetCalories} kcal/day.
          </p>
        </div>
      )}
    </div>
  )
}
