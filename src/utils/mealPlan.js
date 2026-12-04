import { FOODS_BY_ID, MEALS } from '../data/foods'

// How the day's calories are split across meals, by number of meals per day.
const MEAL_SPLITS = {
  2: [['lunch', 0.45], ['dinner', 0.55]],
  3: [['breakfast', 0.3], ['lunch', 0.35], ['dinner', 0.35]],
  4: [['breakfast', 0.25], ['lunch', 0.3], ['snack', 0.15], ['dinner', 0.3]],
  5: [['breakfast', 0.25], ['snack', 0.1], ['lunch', 0.3], ['snack', 0.1], ['dinner', 0.25]],
  6: [['breakfast', 0.2], ['snack', 0.1], ['lunch', 0.25], ['snack', 0.1], ['dinner', 0.25], ['snack', 0.1]],
}

export const MEAL_LABELS = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' }

// Which food tags each diet leaves out.
const DIET_EXCLUDES = {
  none: [],
  vegetarian: ['meat', 'fish'],
  vegan: ['meat', 'fish', 'dairy', 'egg'],
  pescatarian: ['meat'],
  'gluten-free': ['gluten'],
  keto: [],
}

function getFood(foodOrId) {
  return typeof foodOrId === 'string' ? FOODS_BY_ID[foodOrId] : foodOrId
}

// Calories, protein, carbs and fat for an amount of one food.
export function nutritionFor(foodOrId, amount) {
  const food = getFood(foodOrId)
  const factor = amount / 100
  return {
    kcal: food.kcal * factor,
    protein: food.protein * factor,
    carbs: food.carbs * factor,
    fat: food.fat * factor,
  }
}

// Adds up nutrition for a list of { foodId, grams } items.
export function totalNutrition(items) {
  return items.reduce(
    (sum, item) => {
      const n = nutritionFor(item.food ?? item.foodId, item.grams)
      return {
        kcal: sum.kcal + n.kcal,
        protein: sum.protein + n.protein,
        carbs: sum.carbs + n.carbs,
        fat: sum.fat + n.fat,
      }
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

// "2 eggs" or "70 g rolled oats": an amount plus a short food name, for ingredient lists.
export function describeIngredient(foodId, grams) {
  const food = getFood(foodId)
  if (food.unit) return formatAmount(foodId, grams)
  const shortName = food.name.split(',')[0].replace(/\s*\(.*\)/, '').toLowerCase()
  return `${Math.round(grams)} g ${shortName}`
}

// "2 eggs", "1.5 bananas" or "120 g", depending on the food.
export function formatAmount(foodId, grams) {
  const food = getFood(foodId)
  if (food.quantityUnit) {
    const amount = Math.round(grams * 10) / 10
    return `${amount} ${food.quantityUnit}`
  }
  if (food.unit) {
    const count = Math.round((grams / food.unit.grams) * 10) / 10
    return `${count} ${count === 1 ? food.unit.singular : food.unit.plural}`
  }
  return `${Math.round(grams)} g`
}

function fitsDiet(meal, diet) {
  const excluded = DIET_EXCLUDES[diet] ?? []
  const hasExcluded = meal.items.some(([foodId]) => FOODS_BY_ID[foodId].tags.some((tag) => excluded.includes(tag)))
  if (hasExcluded) return false
  if (diet === 'keto') {
    const n = totalNutrition(meal.items.map(([foodId, grams]) => ({ foodId, grams })))
    return (n.carbs * 4) / n.kcal <= 0.15
  }
  return true
}

// Scales a meal's ingredients so the meal lands near the calorie goal.
function scaleMeal(meal, targetKcal) {
  const base = totalNutrition(meal.items.map(([foodId, grams]) => ({ foodId, grams })))
  const factor = targetKcal / base.kcal
  const items = meal.items.map(([foodId, grams]) => {
    const food = FOODS_BY_ID[foodId]
    let scaled = grams * factor
    if (food.unit) {
      // Round pieces (eggs, slices) to the nearest half.
      const count = Math.max(0.5, Math.round((scaled / food.unit.grams) * 2) / 2)
      scaled = count * food.unit.grams
    } else {
      scaled = Math.max(5, Math.round(scaled / 5) * 5)
    }
    return { foodId, grams: scaled }
  })
  return { id: meal.id, name: meal.name, items, totals: totalNutrition(items) }
}

// Builds the recommended day. Changing `shuffle` picks different meals.
export function buildMealPlan(targetKcal, diet, mealsPerDay, shuffle = 0) {
  const split = MEAL_SPLITS[mealsPerDay] ?? MEAL_SPLITS[3]
  const seen = {}
  const meals = split.map(([type, share], slot) => {
    const options = MEALS.filter((m) => m.type === type && fitsDiet(m, diet))
    const choices = options.length > 0 ? options : MEALS.filter((m) => m.type === type)
    seen[type] = (seen[type] ?? 0) + 1
    const pick = choices[(shuffle + seen[type] - 1) % choices.length]
    return { slot, type, label: MEAL_LABELS[type], ...scaleMeal(pick, targetKcal * share) }
  })
  return { meals, totals: totalNutrition(meals.flatMap((m) => m.items)) }
}
