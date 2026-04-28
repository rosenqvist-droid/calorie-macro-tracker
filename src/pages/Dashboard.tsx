import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import './Dashboard.css'

const getTodayDateString = (): string => {
  const now = new Date()
  return `${String(now.getFullYear())}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

const getLocalTime = (isoString: string): string => {
  const date = new Date(isoString)
  const hours = String(date.getHours()).padStart(2, '0')
  const mins = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${mins}`
}

export const Dashboard: React.FC = () => {
  const store = useAppStore()
  const today = getTodayDateString()
  const todayLog = store.logs[today] || store.getOrCreateDailyLog(today)
  const goals = store.calculateDailyGoal()
  const [showWeightModal, setShowWeightModal] = useState(false)
  const [weight, setWeight] = useState(store.profile.weight)

  const totalCalories = todayLog.entries.reduce((sum, e) => sum + e.calories, 0)
  const totalProtein = todayLog.entries.reduce((sum, e) => sum + e.protein, 0)
  const totalFat = todayLog.entries.reduce((sum, e) => sum + e.fat, 0)

  const proteinRemaining = goals.target_protein - totalProtein
  const fatRemaining = goals.target_fat - totalFat

  // Calculate proportional zones
  const under1500 = 1500
  const goalRange = goals.target_calories - 1500
  const maintenanceRange = goals.tdee - goals.target_calories
  const surplusRange = Math.max(100, goals.tdee * 0.5)

  const zoneUnderWidth = (under1500 / (goals.tdee + surplusRange)) * 100
  const zoneDeficitWidth = (goalRange / (goals.tdee + surplusRange)) * 100
  const zoneMaintenanceWidth = (maintenanceRange / (goals.tdee + surplusRange)) * 100
  const zoneSurplusWidth = (surplusRange / (goals.tdee + surplusRange)) * 100

  const progressPercentage = (totalCalories / (goals.tdee + surplusRange)) * 100

  const handleSaveWeight = () => {
    store.setProfile({ weight })
    setShowWeightModal(false)
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-date">{formatDate(today)}</div>
        <div className="header-right">
          <button className="header-button" onClick={() => setShowWeightModal(true)}>
            ⚖️ Weight
          </button>
          <div className="fire-streak-card">
            <span className="fire-icon">🔥</span>
            <span className="streak-number">{todayLog.streak}</span>
          </div>
        </div>
      </div>

      {/* Weight Modal */}
      {showWeightModal && (
        <div className="modal-overlay" onClick={() => setShowWeightModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Update Weight</h3>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(parseFloat(e.target.value))}
              step="0.1"
              placeholder="Weight (kg)"
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={handleSaveWeight}>Save</button>
              <button className="btn btn-secondary" onClick={() => setShowWeightModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Calorie Scale */}
      <div className="calorie-scale-container">
        <div className="scale-bar">
          <div className="scale-zone zone-under" style={{ width: `${zoneUnderWidth}%` }}></div>
          <div className="scale-zone zone-deficit" style={{ width: `${zoneDeficitWidth}%` }}></div>
          <div className="scale-zone zone-maintenance" style={{ width: `${zoneMaintenanceWidth}%` }}></div>
          <div className="scale-zone zone-surplus" style={{ width: `${zoneSurplusWidth}%` }}></div>
          <div className="scale-progress" style={{ left: `${Math.min(progressPercentage, 100)}%` }}></div>
        </div>
        <div className="scale-labels">
          <div className="scale-label">
            <strong>{totalCalories}</strong>
            Consumed
          </div>
          <div className="scale-label">
            <strong>{goals.target_calories}</strong>
            Goal
          </div>
          <div className="scale-label">
            <strong>{goals.tdee}</strong>
            TDEE
          </div>
        </div>
      </div>

      {/* Macro Cards */}
      <div className="macro-cards">
        <div className="macro-card">
          <div className="macro-label">
            <span>Protein</span>
            <span className={proteinRemaining < 0 ? 'over' : ''}>
              {proteinRemaining < 0 ? `${Math.abs(proteinRemaining)}g over` : `${proteinRemaining}g left`}
            </span>
          </div>
          <div className="macro-bar">
            <div className="macro-progress" style={{ width: `${Math.min((totalProtein / goals.target_protein) * 100, 100)}%` }}></div>
          </div>
          <div className="macro-value">{totalProtein}g / {goals.target_protein}g</div>
        </div>

        <div className="macro-card">
          <div className="macro-label">
            <span>Fat</span>
            <span className={fatRemaining < 0 ? 'over' : ''}>
              {fatRemaining < 0 ? `${Math.abs(fatRemaining)}g over` : `${fatRemaining}g left`}
            </span>
          </div>
          <div className="macro-bar">
            <div className="macro-progress" style={{ width: `${Math.min((totalFat / goals.target_fat) * 100, 100)}%` }}></div>
          </div>
          <div className="macro-value">{totalFat}g / {goals.target_fat}g</div>
        </div>
      </div>

      {/* Calorie Bank */}
      <div className="bank-card">
        <div className="bank-header">
          <h3>Calorie Bank</h3>
          <button className="bank-action-btn" onClick={() => {}}>Withdraw</button>
        </div>
        <div className="bank-balance">Balance: {todayLog.bank_balance} cal</div>
      </div>

      {/* Today's Log */}
      <div className="todays-log">
        <h3>Today's Log</h3>
        {todayLog.entries.length === 0 ? (
          <div style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: '16px 0' }}>
            No foods logged yet
          </div>
        ) : (
          <div className="log-entries">
            {todayLog.entries.map((entry) => (
              <div key={entry.id} className="log-entry-card">
                <div className="log-entry-header">
                  <span className="log-time">{getLocalTime(entry.timestamp)}</span>
                  <span className="log-food-name">{entry.food_name}</span>
                  <button onClick={() => store.deleteLogEntry(today, entry.id)} style={{ background: 'none', color: 'var(--color-red)', fontSize: '16px' }}>✕</button>
                </div>
                <div className="log-entry-macros">
                  <span>{entry.calories} cal</span>
                  <span>{entry.protein}g P</span>
                  <span>{entry.fat}g F</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Add */}
      <div className="quick-add">
        <h3>Quick Add</h3>
        <div className="quick-add-buttons">
          {store.getTopFoodsLastWeek().length === 0 ? (
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '13px', padding: '8px 0' }}>
              No frequently used foods
            </div>
          ) : (
            store.getTopFoodsLastWeek().map((food) => (
              <button
                key={food.id}
                className="quick-add-btn"
                onClick={() => {
                  store.logEntry({
                    food_id: food.id,
                    food_name: food.name,
                    amount: food.serving_size,
                    calories: food.calories,
                    protein: food.protein,
                    fat: food.fat,
                    timestamp: new Date().toISOString(),
                  })
                }}
              >
                <span>{food.name}</span>
                <span>+</span>
              </button>
            ))
          )}
        </div>
      </div>

      <div style={{ height: '40px' }}></div>
    </div>
  )
}
