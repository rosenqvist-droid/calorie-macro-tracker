import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Profile {
  weight: number
  height: number
  body_fat: number
  age: number
  gender: 'male' | 'female'
  calculation_mode: 'advanced' | 'standard'
  calorie_override?: number
  protein_override?: number
  fat_override?: number
}

interface Food {
  id: string
  name: string
  calories: number
  protein: number
  fat: number
  serving_size: number
  unit: string
  rating: number
  created_at: string
}

interface LogEntry {
  id: string
  food_id: string
  food_name: string
  amount: number
  calories: number
  protein: number
  fat: number
  timestamp: string // ISO string in UTC
  date: string // YYYY-MM-DD in local time
}

interface DailyLog {
  date: string // YYYY-MM-DD
  entries: LogEntry[]
  weight?: number
  body_fat?: number
  target_calories: number
  target_protein: number
  target_fat: number
  bank_balance: number
  streak: number
}

interface AppState {
  profile: Profile
  foods: Food[]
  logs: Record<string, DailyLog>
  bank_history: Array<{ date: string; amount: number; action: 'deposit' | 'withdraw' }>
  longest_streak: number

  // Actions
  setProfile: (updates: Partial<Profile>) => void
  calculateBMR: () => number
  calculateDailyGoal: () => { tdee: number; target_calories: number; target_protein: number; target_fat: number }
  addFood: (food: Omit<Food, 'id' | 'created_at' | 'rating'>) => void
  deleteFood: (id: string) => void
  updateFood: (id: string, updates: Partial<Food>) => void
  logEntry: (entry: Omit<LogEntry, 'id'>) => void
  deleteLogEntry: (date: string, entryId: string) => void
  getTopFoodsLastWeek: () => Food[]
  getOrCreateDailyLog: (date: string) => DailyLog
  withdrawFromBank: (date: string, amount: number) => void
  depositToBank: (date: string, amount: number) => void
  resetBankOnSunday: () => void
}

const calculateBMRAdvanced = (weight: number, bodyFat: number): number => {
  const leanMass = weight * (1 - bodyFat / 100)
  return 370 + 21.6 * leanMass
}

const calculateBMRStandard = (weight: number, height: number, age: number, gender: 'male' | 'female'): number => {
  const base = 10 * weight + 6.25 * height - 5 * age
  return gender === 'male' ? base + 5 : base - 161
}

const getTodayDateString = (): string => {
  const now = new Date()
  return `${String(now.getFullYear())}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const isSunday = (): boolean => new Date().getDay() === 0

export const useAppStore = create<AppState>()(persist(
  (set, get) => ({
    profile: {
      weight: 75,
      height: 180,
      body_fat: 20,
      age: 30,
      gender: 'male',
      calculation_mode: 'standard',
    },
    foods: [
      {
        id: 'demo1',
        name: 'Chicken Breast',
        calories: 165,
        protein: 31,
        fat: 3.6,
        serving_size: 100,
        unit: 'g',
        rating: 5,
        created_at: new Date().toISOString(),
      },
      {
        id: 'demo2',
        name: 'Rice',
        calories: 130,
        protein: 2.7,
        fat: 0.3,
        serving_size: 100,
        unit: 'g',
        rating: 4,
        created_at: new Date().toISOString(),
      },
    ],
    logs: {},
    bank_history: [],
    longest_streak: 0,

    setProfile: (updates) => set((state) => ({
      profile: { ...state.profile, ...updates },
    })),

    calculateBMR: () => {
      const state = get()
      const { weight, height, age, gender, body_fat, calculation_mode } = state.profile

      if (calculation_mode === 'advanced') {
        return calculateBMRAdvanced(weight, body_fat)
      } else {
        return calculateBMRStandard(weight, height, age, gender)
      }
    },

    calculateDailyGoal: () => {
      const state = get()
      const bmr = state.calculateBMR()
      const tdee = Math.round(bmr * 1.2)
      const target_calories = state.profile.calorie_override || tdee - 500
      const target_protein = state.profile.protein_override || Math.round(state.profile.weight * 2)
      const target_fat = state.profile.fat_override || Math.round(state.profile.weight * 0.65)

      return {
        tdee,
        target_calories,
        target_protein,
        target_fat,
      }
    },

    addFood: (food) => set((state) => ({
      foods: [...state.foods, {
        id: `food_${Date.now()}`,
        ...food,
        created_at: new Date().toISOString(),
        rating: 0,
      }],
    })),

    deleteFood: (id) => set((state) => ({
      foods: state.foods.filter((f) => f.id !== id),
    })),

    updateFood: (id, updates) => set((state) => ({
      foods: state.foods.map((f) => f.id === id ? { ...f, ...updates } : f),
    })),

    logEntry: (entry) => set((state) => {
      const today = getTodayDateString()
      const existing = state.logs[today] || state.getOrCreateDailyLog(today)
      const goals = state.calculateDailyGoal()

      return {
        logs: {
          ...state.logs,
          [today]: {
            ...existing,
            entries: [...existing.entries, {
              id: `entry_${Date.now()}`,
              ...entry,
              date: today,
            }],
          },
        },
      }
    }),

    deleteLogEntry: (date, entryId) => set((state) => ({
      logs: {
        ...state.logs,
        [date]: {
          ...state.logs[date],
          entries: state.logs[date]?.entries.filter((e) => e.id !== entryId) || [],
        },
      },
    })),

    getTopFoodsLastWeek: () => {
      const state = get()
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      const foodCounts: Record<string, { food: Food; count: number }> = {}

      Object.values(state.logs).forEach((log) => {
        const logDate = new Date(log.date)
        if (logDate > sevenDaysAgo) {
          log.entries.forEach((entry) => {
            if (!foodCounts[entry.food_id]) {
              const food = state.foods.find((f) => f.id === entry.food_id)
              if (food) {
                foodCounts[entry.food_id] = { food, count: 0 }
              }
            }
            if (foodCounts[entry.food_id]) {
              foodCounts[entry.food_id].count += 1
            }
          })
        }
      })

      return Object.values(foodCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map((item) => item.food)
    },

    getOrCreateDailyLog: (date) => {
      const state = get()
      const goals = state.calculateDailyGoal()

      return state.logs[date] || {
        date,
        entries: [],
        target_calories: goals.target_calories,
        target_protein: goals.target_protein,
        target_fat: goals.target_fat,
        bank_balance: state.logs[date]?.bank_balance || 0,
        streak: 0,
      }
    },

    withdrawFromBank: (date, amount) => set((state) => {
      const log = state.logs[date]
      if (!log || log.bank_balance < amount) return state

      return {
        logs: {
          ...state.logs,
          [date]: {
            ...log,
            bank_balance: log.bank_balance - amount,
            target_calories: log.target_calories + amount,
          },
        },
        bank_history: [...state.bank_history, { date, amount, action: 'withdraw' }],
      }
    }),

    depositToBank: (date, amount) => set((state) => {
      const log = state.logs[date] || state.getOrCreateDailyLog(date)

      return {
        logs: {
          ...state.logs,
          [date]: {
            ...log,
            bank_balance: log.bank_balance + amount,
          },
        },
        bank_history: [...state.bank_history, { date, amount, action: 'deposit' }],
      }
    }),

    resetBankOnSunday: () => set((state) => {
      if (!isSunday()) return state

      const today = getTodayDateString()
      const log = state.logs[today]

      return {
        logs: {
          ...state.logs,
          [today]: {
            ...log,
            bank_balance: 0,
          },
        },
      }
    }),
  }),
  {
    name: 'calorie-tracker-storage',
  },
))
