// Food database. Nutrition values are approximate and given per 100 g.
// serving: the default amount used when you add a food to your day.
// unit: optional, for foods counted in pieces (eggs, bananas, slices).
// tags: used to filter meals by diet (meat, fish, dairy, egg, gluten).

export const FOODS = [
  // Breakfast staples
  { id: 'oats', name: 'Rolled oats (dry)', kcal: 379, protein: 13.2, carbs: 67.7, fat: 6.5, serving: { label: '½ cup', grams: 40 }, tags: ['gluten'] },
  { id: 'greek-yogurt', name: 'Greek yogurt, plain nonfat', kcal: 59, protein: 10.2, carbs: 3.6, fat: 0.4, serving: { label: '1 container', grams: 170 }, tags: ['dairy'] },
  { id: 'cottage-cheese', name: 'Cottage cheese, 2%', kcal: 81, protein: 10.5, carbs: 4.8, fat: 2.3, serving: { label: '½ cup', grams: 113 }, tags: ['dairy'] },
  { id: 'egg', name: 'Egg', kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5, serving: { label: '1 large egg', grams: 50 }, unit: { singular: 'egg', plural: 'eggs', grams: 50 }, tags: ['egg'] },
  { id: 'wheat-bread', name: 'Whole wheat bread', kcal: 247, protein: 13, carbs: 41, fat: 3.4, serving: { label: '1 slice', grams: 32 }, unit: { singular: 'slice', plural: 'slices', grams: 32 }, tags: ['gluten'] },
  { id: 'bagel', name: 'Plain bagel', kcal: 250, protein: 10, carbs: 49, fat: 1.5, serving: { label: '1 bagel', grams: 105 }, unit: { singular: 'bagel', plural: 'bagels', grams: 105 }, tags: ['gluten'] },
  { id: 'milk', name: 'Milk, 2%', kcal: 50, protein: 3.3, carbs: 4.8, fat: 2, serving: { label: '1 cup', grams: 244 }, tags: ['dairy'] },
  { id: 'soy-milk', name: 'Soy milk, unsweetened', kcal: 33, protein: 3.3, carbs: 1.2, fat: 1.8, serving: { label: '1 cup', grams: 240 }, tags: [] },
  { id: 'peanut-butter', name: 'Peanut butter', kcal: 588, protein: 25, carbs: 20, fat: 50, serving: { label: '2 tbsp', grams: 32 }, tags: [] },
  { id: 'chia', name: 'Chia seeds', kcal: 486, protein: 16.5, carbs: 42, fat: 30.7, serving: { label: '1 tbsp', grams: 12 }, tags: [] },
  { id: 'whey', name: 'Whey protein powder', kcal: 380, protein: 78, carbs: 8, fat: 5, serving: { label: '1 scoop', grams: 30 }, tags: ['dairy'] },

  // Fruit
  { id: 'banana', name: 'Banana', kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3, serving: { label: '1 medium', grams: 118 }, unit: { singular: 'banana', plural: 'bananas', grams: 118 }, tags: [] },
  { id: 'apple', name: 'Apple', kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2, serving: { label: '1 medium', grams: 182 }, unit: { singular: 'apple', plural: 'apples', grams: 182 }, tags: [] },
  { id: 'orange', name: 'Orange', kcal: 47, protein: 0.9, carbs: 11.8, fat: 0.1, serving: { label: '1 medium', grams: 131 }, unit: { singular: 'orange', plural: 'oranges', grams: 131 }, tags: [] },
  { id: 'blueberries', name: 'Blueberries', kcal: 57, protein: 0.7, carbs: 14.5, fat: 0.3, serving: { label: '½ cup', grams: 75 }, tags: [] },
  { id: 'strawberries', name: 'Strawberries', kcal: 32, protein: 0.7, carbs: 7.7, fat: 0.3, serving: { label: '1 cup', grams: 150 }, tags: [] },
  { id: 'avocado', name: 'Avocado', kcal: 160, protein: 2, carbs: 8.5, fat: 14.7, serving: { label: '½ avocado', grams: 100 }, tags: [] },
  { id: 'orange-juice', name: 'Orange juice', kcal: 45, protein: 0.7, carbs: 10.4, fat: 0.2, serving: { label: '1 cup', grams: 248 }, tags: [] },

  // Protein
  { id: 'chicken', name: 'Chicken breast, cooked', kcal: 165, protein: 31, carbs: 0, fat: 3.6, serving: { label: '1 portion', grams: 120 }, tags: ['meat'] },
  { id: 'beef', name: 'Lean ground beef (90%), cooked', kcal: 217, protein: 26, carbs: 0, fat: 12, serving: { label: '1 portion', grams: 100 }, tags: ['meat'] },
  { id: 'salmon', name: 'Salmon, cooked', kcal: 206, protein: 22, carbs: 0, fat: 12, serving: { label: '1 fillet', grams: 120 }, tags: ['fish'] },
  { id: 'tuna', name: 'Tuna, canned in water', kcal: 116, protein: 25.5, carbs: 0, fat: 0.8, serving: { label: '1 can', grams: 120 }, tags: ['fish'] },
  { id: 'shrimp', name: 'Shrimp, cooked', kcal: 99, protein: 24, carbs: 0.2, fat: 0.3, serving: { label: '1 portion', grams: 100 }, tags: ['fish'] },
  { id: 'tofu', name: 'Tofu, firm', kcal: 144, protein: 17.3, carbs: 2.8, fat: 8.7, serving: { label: '1 portion', grams: 150 }, tags: [] },
  { id: 'lentils', name: 'Lentils, cooked', kcal: 116, protein: 9, carbs: 20, fat: 0.4, serving: { label: '¾ cup', grams: 150 }, tags: [] },
  { id: 'black-beans', name: 'Black beans, cooked', kcal: 132, protein: 8.9, carbs: 23.7, fat: 0.5, serving: { label: '¾ cup', grams: 130 }, tags: [] },
  { id: 'chickpeas', name: 'Chickpeas, cooked', kcal: 164, protein: 8.9, carbs: 27.4, fat: 2.6, serving: { label: '¾ cup', grams: 125 }, tags: [] },

  // Grains and starches
  { id: 'brown-rice', name: 'Brown rice, cooked', kcal: 112, protein: 2.3, carbs: 23.5, fat: 0.8, serving: { label: '1 cup', grams: 195 }, tags: [] },
  { id: 'white-rice', name: 'White rice, cooked', kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, serving: { label: '1 cup', grams: 158 }, tags: [] },
  { id: 'quinoa', name: 'Quinoa, cooked', kcal: 120, protein: 4.4, carbs: 21.3, fat: 1.9, serving: { label: '1 cup', grams: 185 }, tags: [] },
  { id: 'pasta', name: 'Whole wheat pasta, cooked', kcal: 149, protein: 6, carbs: 30, fat: 1.7, serving: { label: '1 cup', grams: 140 }, tags: ['gluten'] },
  { id: 'sweet-potato', name: 'Sweet potato, baked', kcal: 90, protein: 2, carbs: 20.7, fat: 0.2, serving: { label: '1 medium', grams: 150 }, tags: [] },
  { id: 'potato', name: 'Potato, baked', kcal: 93, protein: 2.5, carbs: 21, fat: 0.1, serving: { label: '1 medium', grams: 170 }, tags: [] },
  { id: 'corn-tortilla', name: 'Corn tortilla', kcal: 218, protein: 5.7, carbs: 44.6, fat: 2.9, serving: { label: '1 tortilla', grams: 26 }, unit: { singular: 'corn tortilla', plural: 'corn tortillas', grams: 26 }, tags: [] },
  { id: 'wheat-tortilla', name: 'Whole wheat tortilla', kcal: 310, protein: 9, carbs: 50, fat: 8, serving: { label: '1 large', grams: 45 }, unit: { singular: 'wheat tortilla', plural: 'wheat tortillas', grams: 45 }, tags: ['gluten'] },

  // Vegetables
  { id: 'broccoli', name: 'Broccoli, cooked', kcal: 35, protein: 2.4, carbs: 7.2, fat: 0.4, serving: { label: '1 cup', grams: 156 }, tags: [] },
  { id: 'spinach', name: 'Spinach, raw', kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4, serving: { label: '1 cup', grams: 30 }, tags: [] },
  { id: 'greens', name: 'Mixed salad greens', kcal: 20, protein: 1.5, carbs: 3.5, fat: 0.2, serving: { label: '2 cups', grams: 80 }, tags: [] },
  { id: 'bell-pepper', name: 'Bell pepper', kcal: 31, protein: 1, carbs: 6, fat: 0.3, serving: { label: '1 medium', grams: 120 }, tags: [] },
  { id: 'zucchini', name: 'Zucchini', kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3, serving: { label: '1 medium', grams: 200 }, tags: [] },
  { id: 'cauliflower-rice', name: 'Cauliflower rice', kcal: 25, protein: 1.9, carbs: 5, fat: 0.3, serving: { label: '1 cup', grams: 110 }, tags: [] },
  { id: 'marinara', name: 'Marinara sauce', kcal: 50, protein: 1.5, carbs: 8, fat: 1.5, serving: { label: '½ cup', grams: 125 }, tags: [] },

  // Fats, dairy and snacks
  { id: 'olive-oil', name: 'Olive oil', kcal: 884, protein: 0, carbs: 0, fat: 100, serving: { label: '1 tbsp', grams: 14 }, tags: [] },
  { id: 'cheddar', name: 'Cheddar cheese', kcal: 403, protein: 25, carbs: 1.3, fat: 33, serving: { label: '1 slice', grams: 28 }, tags: ['dairy'] },
  { id: 'feta', name: 'Feta cheese', kcal: 264, protein: 14, carbs: 4, fat: 21, serving: { label: '¼ cup', grams: 38 }, tags: ['dairy'] },
  { id: 'almonds', name: 'Almonds', kcal: 579, protein: 21, carbs: 22, fat: 50, serving: { label: '1 handful', grams: 28 }, tags: [] },
  { id: 'hummus', name: 'Hummus', kcal: 166, protein: 7.9, carbs: 14.3, fat: 9.6, serving: { label: '2 tbsp', grams: 30 }, tags: [] },
  { id: 'dark-chocolate', name: 'Dark chocolate (70%)', kcal: 598, protein: 7.8, carbs: 46, fat: 43, serving: { label: '¼ bar', grams: 28 }, tags: [] },
  { id: 'pizza', name: 'Cheese pizza', kcal: 266, protein: 11.4, carbs: 33, fat: 10, serving: { label: '1 slice', grams: 107 }, unit: { singular: 'slice of pizza', plural: 'slices of pizza', grams: 107 }, tags: ['dairy', 'gluten'] },
  { id: 'fries', name: 'French fries', kcal: 312, protein: 3.4, carbs: 41, fat: 15, serving: { label: '1 medium order', grams: 117 }, tags: [] },
]

export const FOODS_BY_ID = Object.fromEntries(FOODS.map((food) => [food.id, food]))

// Recommended meals. Ingredient amounts are for one base portion and get scaled to your calorie target.
export const MEALS = [
  // Breakfast
  { id: 'oatmeal', type: 'breakfast', name: 'Peanut butter oatmeal', items: [['oats', 60], ['milk', 240], ['banana', 118], ['peanut-butter', 16]] },
  { id: 'overnight-oats', type: 'breakfast', name: 'Overnight oats with berries', items: [['oats', 60], ['soy-milk', 240], ['chia', 12], ['blueberries', 75]] },
  { id: 'parfait', type: 'breakfast', name: 'Greek yogurt parfait', items: [['greek-yogurt', 200], ['blueberries', 100], ['almonds', 20], ['chia', 10]] },
  { id: 'omelette', type: 'breakfast', name: 'Veggie omelette with toast', items: [['egg', 150], ['spinach', 30], ['bell-pepper', 60], ['cheddar', 20], ['wheat-bread', 32]] },
  { id: 'tofu-scramble', type: 'breakfast', name: 'Tofu scramble tacos', items: [['tofu', 200], ['spinach', 30], ['bell-pepper', 60], ['olive-oil', 7], ['corn-tortilla', 52]] },
  { id: 'avocado-eggs', type: 'breakfast', name: 'Eggs with avocado and cheese', items: [['egg', 150], ['avocado', 100], ['cheddar', 20], ['spinach', 30]] },

  // Lunch
  { id: 'chicken-bowl', type: 'lunch', name: 'Chicken and rice bowl', items: [['chicken', 150], ['brown-rice', 180], ['broccoli', 100], ['olive-oil', 7]] },
  { id: 'chicken-wrap', type: 'lunch', name: 'Chicken avocado wrap', items: [['wheat-tortilla', 45], ['chicken', 120], ['avocado', 50], ['greens', 40], ['bell-pepper', 50]] },
  { id: 'lentil-salad', type: 'lunch', name: 'Lentil and quinoa salad with feta', items: [['lentils', 150], ['quinoa', 150], ['spinach', 40], ['bell-pepper', 60], ['feta', 30], ['olive-oil', 10]] },
  { id: 'chickpea-bowl', type: 'lunch', name: 'Chickpea hummus bowl', items: [['chickpeas', 150], ['quinoa', 150], ['hummus', 40], ['greens', 50], ['bell-pepper', 60], ['olive-oil', 7]] },
  { id: 'tuna-salad', type: 'lunch', name: 'Tuna avocado salad', items: [['tuna', 150], ['greens', 80], ['avocado', 75], ['olive-oil', 10], ['bell-pepper', 50]] },
  { id: 'chicken-salad', type: 'lunch', name: 'Chicken cobb salad', items: [['chicken', 150], ['greens', 80], ['avocado', 75], ['cheddar', 28], ['olive-oil', 10]] },

  // Dinner
  { id: 'salmon-plate', type: 'dinner', name: 'Salmon with sweet potato and broccoli', items: [['salmon', 150], ['sweet-potato', 200], ['broccoli', 120], ['olive-oil', 5]] },
  { id: 'beef-pasta', type: 'dinner', name: 'Beef pasta with marinara', items: [['pasta', 180], ['beef', 120], ['marinara', 125], ['bell-pepper', 60]] },
  { id: 'tofu-stir-fry', type: 'dinner', name: 'Tofu veggie stir-fry with rice', items: [['tofu', 200], ['brown-rice', 180], ['broccoli', 120], ['bell-pepper', 80], ['olive-oil', 10]] },
  { id: 'bean-tacos', type: 'dinner', name: 'Black bean tacos', items: [['corn-tortilla', 78], ['black-beans', 150], ['avocado', 50], ['cheddar', 28], ['bell-pepper', 60]] },
  { id: 'chicken-potato', type: 'dinner', name: 'Chicken with baked potato and broccoli', items: [['chicken', 150], ['potato', 200], ['broccoli', 120], ['olive-oil', 7]] },
  { id: 'shrimp-cauli', type: 'dinner', name: 'Garlic shrimp with cauliflower rice', items: [['shrimp', 180], ['cauliflower-rice', 200], ['zucchini', 100], ['olive-oil', 15]] },
  { id: 'beef-zucchini', type: 'dinner', name: 'Cheesy beef and zucchini skillet', items: [['beef', 150], ['zucchini', 150], ['cheddar', 28], ['olive-oil', 10]] },

  // Snacks
  { id: 'apple-pb', type: 'snack', name: 'Apple with peanut butter', items: [['apple', 182], ['peanut-butter', 16]] },
  { id: 'yogurt-berries', type: 'snack', name: 'Greek yogurt with berries', items: [['greek-yogurt', 170], ['blueberries', 50]] },
  { id: 'hummus-peppers', type: 'snack', name: 'Hummus and bell pepper', items: [['hummus', 60], ['bell-pepper', 120]] },
  { id: 'cheese-almonds', type: 'snack', name: 'Cheese and almonds', items: [['cheddar', 28], ['almonds', 15]] },
  { id: 'almonds-berries', type: 'snack', name: 'Almonds and strawberries', items: [['almonds', 20], ['strawberries', 150]] },
  { id: 'boiled-eggs', type: 'snack', name: 'Hard-boiled eggs with almonds', items: [['egg', 100], ['almonds', 10]] },
  { id: 'protein-shake', type: 'snack', name: 'Banana protein shake', items: [['whey', 30], ['banana', 118], ['milk', 240]] },
]
