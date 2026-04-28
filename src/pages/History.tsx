import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import './History.css'

const getTodayDateString = (): string => {
  const now = new Date()
  return `${String(now.getFullYear())}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

const getLastSevenDays = (): string[] => {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    days.push(
      `${String(date.getFullYear())}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    )
  }
  return days
}

export const History: React.FC = () => {
  const store = useAppStore()
  const [showChart, setShowChart] = useState(false)

  const sevenDays = getLastSevenDays()
  const sevenDayLogs = sevenDays.map((day) => store.logs[day])

  const avgCalories =
    sevenDayLogs.length > 0
      ? Math.round(
          sevenDayLogs.reduce((sum, log) => sum + (log?.entries.reduce((s, e) => s + e.calories, 0) || 0), 0) /
            sevenDayLogs.length
        )
      : 0

  const totalCaloriesSurplus = sevenDayLogs.reduce((sum, log) => {
    if (!log) return sum
    const dailyCalories = log.entries.reduce((s, e) => s + e.calories, 0)
    const surplus = dailyCalories - log.target_calories
    return sum + (surplus > 0 ? surplus : 0)
  }, 0)

  const totalCalorieDeficit = sevenDayLogs.reduce((sum, log) => {
    if (!log) return sum
    const dailyCalories = log.entries.reduce((s, e) => s + e.calories, 0)
    const deficit = log.target_calories - dailyCalories
    return sum + (deficit > 0 ? deficit : 0)
  }, 0)

  const daysLogged = sevenDayLogs.filter((log) => log && log.entries.length > 0).length

  return (
    <div className="history-page">
      {/* Header */}
      <div className="history-header">
        <h1>History</h1>
        <button className="chart-btn" onClick={() => setShowChart(true)}>📈</button>
      </div>

      {/* Chart Modal */}
      {showChart && (
        <div className="modal-overlay" onClick={() => setShowChart(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Trend Chart</h3>
              <button onClick={() => setShowChart(false)}>✕</button>
            </div>
            <div className="chart-placeholder">
              <p>Weight & Body Fat % Trend Chart</p>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>30-day historical data</p>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Overview */}
      <div className="weekly-overview">
        <h3>Weekly Overview</h3>
        <div className="overview-grid">
          <div className="overview-card">
            <span className="label">Avg Daily Calories</span>
            <span className="value">{avgCalories}</span>
          </div>
          <div className="overview-card">
            <span className="label">Days Logged</span>
            <span className="value">{daysLogged}</span>
          </div>
          <div className="overview-card">
            <span className="label">Total Deficit</span>
            <span className="value" style={{ color: 'var(--color-green)' }}>-{totalCalorieDeficit}</span>
          </div>
          <div className="overview-card">
            <span className="label">Total Surplus</span>
            <span className="value" style={{ color: 'var(--color-orange)' }}>+{totalCaloriesSurplus}</span>
          </div>
        </div>
      </div>

      {/* Past Days List */}
      <div className="past-days-list">
        <h3>Past Days</h3>
        {sevenDays
          .slice()
          .reverse()
          .map((day, idx) => {
            const log = store.logs[day]
            if (!log) return null

            const dailyCalories = log.entries.reduce((sum, e) => sum + e.calories, 0)
            const dailyProtein = log.entries.reduce((sum, e) => sum + e.protein, 0)
            const dailyFat = log.entries.reduce((sum, e) => sum + e.fat, 0)
            const surplus = dailyCalories - log.target_calories

            return (
              <details key={day} className="past-day-card">
                <summary>
                  <div className="day-header">
                    <div className="day-date">{formatDate(day)}</div>
                    <div className="day-stats">
                      <span>{dailyCalories} / {log.target_calories} cal</span>
                      <span className={surplus > 0 ? 'surplus' : 'deficit'}>
                        {surplus > 0 ? `+${surplus}` : `${surplus}`}
                      </span>
                    </div>
                  </div>
                </summary>
                <div className="day-details">
                  <div className="details-row">
                    <span>Protein</span>
                    <span>{dailyProtein}g / {log.target_protein}g</span>
                  </div>
                  <div className="details-row">
                    <span>Fat</span>
                    <span>{dailyFat}g / {log.target_fat}g</span>
                  </div>
                  {log.weight && (
                    <div className="details-row">
                      <span>Weight</span>
                      <span>{log.weight}kg</span>
                    </div>
                  )}
                  {log.body_fat && (
                    <div className="details-row">
                      <span>Body Fat</span>
                      <span>{log.body_fat}%</span>
                    </div>
                  )}
                  {log.entries.length > 0 && (
                    <div style={{ marginTop: '12px' }}>
                      <strong>Entries:</strong>
                      {log.entries.map((entry) => (
                        <div key={entry.id} style={{ fontSize: '13px', marginTop: '4px', color: 'var(--color-text-secondary)' }}>
                          {entry.food_name} - {entry.calories} cal
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            )
          })}
      </div>

      <div style={{ height: '40px' }}></div>
    </div>
  )
}
