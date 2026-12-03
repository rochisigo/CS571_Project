// USDA FoodData Central API (from Brian's test call).
// The key comes from VITE_USDA_API_KEY in your .env file.
const key = import.meta.env.VITE_USDA_API_KEY

// Test call: logs a list of foods from the USDA database to the browser console.
export async function testFoodApi() {
  try {
    const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/list?api_key=${key}`)
    if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    console.log(await res.json())
  } catch (error) {
    console.error('Food API request failed:', error)
  }
}