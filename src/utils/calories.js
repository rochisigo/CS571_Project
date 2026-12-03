// Calorie math for the profile page. Everything is converted to metric (kg, cm) before calculating.

export const KG_PER_LB = 0.453592
const CM_PER_INCH = 2.54
const KCAL_PER_KG = 7700 // about 7,700 kcal per kg of body weight

export const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary', description: 'Desk job, little or no exercise', factor: 1.2 },
  { value: 'light', label: 'Lightly active', description: 'Light exercise 1–3 days a week', factor: 1.375 },
  { value: 'moderate', label: 'Moderately active', description: 'Moderate exercise 3–5 days a week', factor: 1.55 },
  { value: 'very', label: 'Very active', description: 'Hard exercise 6–7 days a week', factor: 1.725 },
  { value: 'extra', label: 'Extra active', description: 'Physical job or training twice a day', factor: 1.9 },
]

// Weekly weight change. Index is stored in the form so it works in either unit system.
export const PACE_OPTIONS = [
  { label: 'Slow', kg: 0.25, lb: 0.5 },
  { label: 'Steady', kg: 0.5, lb: 1 },
  { label: 'Fast', kg: 0.75, lb: 1.5 },
  { label: 'Aggressive', kg: 1, lb: 2 },
]

export const DIET_TYPES = [
  { value: 'none', label: 'No preference' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'keto', label: 'Low carb / keto' },
  { value: 'gluten-free', label: 'Gluten-free' },
]

const roundTo = (value, step) => Math.round(value / step) * step

// Converts a weight typed by the user into kilograms.
export function toKg(value, units) {
  const n = Number(value)
  return units === 'metric' ? n : n * KG_PER_LB
}

export function heightInCm(form) {
  if (form.units === 'metric') return Number(form.heightCm)
  return (Number(form.heightFt) * 12 + Number(form.heightIn || 0)) * CM_PER_INCH
}

export function weeklyChangeKg(form) {
  const pace = PACE_OPTIONS[Number(form.pace)]
  return form.units === 'metric' ? pace.kg : pace.lb * KG_PER_LB
}

// Returns the form with height and weights converted to the other unit system.
export function convertUnits(form, newUnits) {
  if (form.units === newUnits) return form
  const toImperial = newUnits === 'imperial'
  const convertWeight = (value) => {
    if (value === '') return ''
    const converted = toImperial ? Number(value) / KG_PER_LB : Number(value) * KG_PER_LB
    return String(Math.round(converted * 10) / 10)
  }

  const next = {
    ...form,
    units: newUnits,
    weight: convertWeight(form.weight),
    targetWeight: convertWeight(form.targetWeight),
  }

  if (toImperial && form.heightCm !== '') {
    const totalInches = Math.round(Number(form.heightCm) / CM_PER_INCH)
    next.heightFt = String(Math.floor(totalInches / 12))
    next.heightIn = String(totalInches % 12)
  } else if (!toImperial && form.heightFt !== '') {
    next.heightCm = String(Math.round(heightInCm(form)))
  }
  return next
}

// Returns an error message when the target weight goes the wrong way for the chosen goal.
export function targetWeightError(form) {
  if (form.goal === 'maintain' || form.targetWeight === '' || form.weight === '') return null
  const current = Number(form.weight)
  const target = Number(form.targetWeight)
  if (form.goal === 'lose' && target >= current) return 'To lose weight, the target must be below your current weight.'
  if (form.goal === 'gain' && target <= current) return 'To gain weight, the target must be above your current weight.'
  return null
}

export function calculatePlan(form) {
  const weightKg = toKg(form.weight, form.units)
  const heightCm = heightInCm(form)
  const age = Number(form.age)
  const hasBodyFat = form.bodyFat !== ''

  // Resting calories (BMR). Katch-McArdle is more accurate when body fat is known.
  let bmr
  let formula
  if (hasBodyFat) {
    const leanMassKg = weightKg * (1 - Number(form.bodyFat) / 100)
    bmr = 370 + 21.6 * leanMassKg
    formula = 'Katch-McArdle (uses your body fat %)'
  } else {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (form.sex === 'male' ? 5 : -161)
    formula = 'Mifflin-St Jeor'
  }

  const activity = ACTIVITY_LEVELS.find((level) => level.value === form.activity)
  const maintenance = bmr * activity.factor

  const weeklyKg = form.goal === 'maintain' ? 0 : weeklyChangeKg(form)
  const dailyChange = (weeklyKg * KCAL_PER_KG) / 7
  let target = maintenance
  if (form.goal === 'lose') target -= dailyChange
  if (form.goal === 'gain') target += dailyChange

  // Commonly used lower limits for eating without medical supervision.
  const minimum = form.sex === 'male' ? 1500 : 1200
  const raisedToMinimum = target < minimum
  if (raisedToMinimum) target = minimum
  target = roundTo(target, 10)

  // Simple starting split: protein by body weight, 25% of calories from fat, the rest carbs.
  // For low carb / keto, carbs are capped at 40 g and the rest comes from fat.
  const protein = Math.round(1.6 * weightKg)
  let fat = Math.round((target * 0.25) / 9)
  let carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4))
  if (form.diet === 'keto') {
    carbs = 40
    fat = Math.max(0, Math.round((target - protein * 4 - carbs * 4) / 9))
  }

  // The real weekly change can be smaller than the chosen pace if the target was raised to the minimum.
  let dailyDifference = 0
  if (form.goal === 'lose') dailyDifference = Math.max(0, maintenance - target)
  if (form.goal === 'gain') dailyDifference = target - maintenance
  dailyDifference = roundTo(dailyDifference, 10)
  const actualWeeklyKg = (dailyDifference * 7) / KCAL_PER_KG
  const weeklyChange = form.units === 'metric' ? actualWeeklyKg : actualWeeklyKg / KG_PER_LB

  let weeksToTarget = null
  if (actualWeeklyKg > 0 && form.targetWeight !== '') {
    const differenceKg = Math.abs(weightKg - toKg(form.targetWeight, form.units))
    weeksToTarget = Math.ceil(differenceKg / actualWeeklyKg)
  }

  return {
    name: form.name.trim(),
    goal: form.goal,
    units: form.units,
    weeklyChange: Math.round(weeklyChange * 100) / 100,
    targetWeight: form.targetWeight,
    bmr: roundTo(bmr, 10),
    maintenance: roundTo(maintenance, 10),
    target,
    dailyDifference,
    raisedToMinimum,
    minimum,
    formula,
    macros: { protein, carbs, fat },
    weeksToTarget,
  }
}
