# Calorie & Macro Tracker

A premium iOS-native Calorie & Macro Tracking App built with React, TypeScript, and Zustand.

## ✨ Features

### 📊 Dashboard
- Today's calorie overview with proportional visual scale
- Macro tracking (Protein & Fat) with progress indicators
- Calorie Bank feature for weekly deficit savings
- Today's log with timestamps (24h format, UTC→local conversion)
- Quick Add for frequently used foods (last 7 days)

### 🍔 Foods
- Food database management with full CRUD
- Real-time search and filtering
- Multiple sort options (Most Used, Protein, Calories, Rating, A-Z)
- Quick logging to today's meals
- iOS-style action buttons

### 📈 History
- Weekly overview with calorie averages
- Immutable daily snapshots preserving original goals
- Expandable past day cards
- Trend chart modal (Weight & Body Fat %)
- Surplus/deficit calculations

### ⚙️ Settings
- Dual-mode TDEE calculation (Advanced & Standard)
- Profile configuration (Weight, Height, Body Fat %, Age, Gender)
- Live goal calculations
- Manual override options
- Real-time BMR & TDEE display

## 🎨 Design

✅ **Apple HIG Compliant** - Clean white cards on soft gray background
✅ **Full Dark Mode Support** - Complete prefers-color-scheme implementation
✅ **Responsive** - Works on all screen sizes
✅ **Native Feel** - iOS-style interactions and smooth animations
✅ **Premium Elevation** - Subtle shadows with CSS variables

## 🧮 Calculation Engine

### Advanced Mode (Katch-McArdle)
```
BMR = 370 + (21.6 × Lean Mass)
TDEE = BMR × 1.2
Daily Goal = TDEE - 500
```

### Standard Mode (Mifflin-St Jeor)
```
Male BMR: (10W) + (6.25H) - (5A) + 5
Female BMR: (10W) + (6.25H) - (5A) - 161
TDEE = BMR × 1.2
Daily Goal = TDEE - 500
```

### Macros
```
Protein = Weight × 2g
Fat = Weight × 0.65g
```

### Rounding
- **Internal**: Full precision calculations
- **Output**: Only final displayed values rounded
- **Database**: Immutable snapshots for historical integrity

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Development server (port 3000)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## 📦 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Zustand** - State management with persistence
- **Vite** - Fast build tool
- **CSS3** - Apple HIG design system
- **LocalStorage** - Persistent data storage
- **date-fns** - Timezone handling

## 🏗️ Project Structure

```
src/
├── pages/
│   ├── Dashboard.tsx/css     # Today's overview
│   ├── Foods.tsx/css         # Database management
│   ├── History.tsx/css       # Analytics & trends
│   └── Settings.tsx/css      # Configuration
├── store/
│   └── appStore.ts           # Zustand store + calculations
├── App.tsx/css               # Main app & tab navigation
├── main.tsx                  # React entry point
└── globals.css               # Design system variables
```

## 💾 Data Persistence

All data is automatically persisted to browser localStorage:
- User profile & settings
- Food database
- Daily logs with immutable snapshots
- Calorie bank history
- Streak tracking

## 🔐 Data Architecture

**Immutable Daily Snapshots**: Each day's log preserves the exact goal values (calories, protein, fat) as they were on that day. Past logs are never recalculated based on current settings.

**Strict Date Uniqueness**: YYYY-MM-DD local date format prevents duplicate entries for the same day.

**UTC Storage**: All timestamps stored in UTC, converted to local timezone for display.

## 📱 Browser Support

- iOS Safari 14+
- Chrome/Edge 90+
- Firefox 88+
- Safari macOS 11+

## 📄 License

MIT
