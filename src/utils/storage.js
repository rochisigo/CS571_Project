// Saves data in the browser (localStorage) so it is still there after a refresh.
// Every call is wrapped in try/catch because storage can be blocked, for example in private windows.

const PROFILE_KEY = 'calorieTracker.profile'
const LOG_KEY = 'calorieTracker.log'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Saving is optional, so the app still works without it.
  }
}

const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD

// The profile is { form, plan }.
export const loadProfile = () => read(PROFILE_KEY)
export const saveProfile = (profile) => write(PROFILE_KEY, profile)
export const clearProfile = () => write(PROFILE_KEY, null)

// The food log only keeps today's foods. A new day starts empty.
export function loadTodayLog() {
  const saved = read(LOG_KEY)
  return saved?.date === today() ? saved.items : []
}

export const saveTodayLog = (items) => write(LOG_KEY, { date: today(), items })
