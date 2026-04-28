import React from 'react'
import { useAppStore } from '../store/appStore'
import './Settings.css'

export const Settings: React.FC = () => {
  const store = useAppStore()
  const goals = store.calculateDailyGoal()

  const handleProfileChange = (key: string, value: any) => {
    store.setProfile({ [key]: value })
  }

  return (
    <div className="settings-page">
      {/* Header */}
      <div className="settings-header">
        <h1>Settings</h1>
      </div>

      {/* Calculation Mode */}
      <div className="settings-card">
        <div className="card-title">Calculation Mode</div>
        <div className="toggle-group">
          <button
            className={`toggle-btn ${store.profile.calculation_mode === 'advanced' ? 'active' : ''}`}
            onClick={() => handleProfileChange('calculation_mode', 'advanced')}
          >
            Advanced (Katch-McArdle)
          </button>
          <button
            className={`toggle-btn ${store.profile.calculation_mode === 'standard' ? 'active' : ''}`}
            onClick={() => handleProfileChange('calculation_mode', 'standard')}
          >
            Standard (Mifflin-St Jeor)
          </button>
        </div>
      </div>

      {/* Profile Inputs */}
      <div className="settings-card">
        <div className="card-title">Profile</div>

        <div className="input-group">
          <label>Weight (kg)</label>
          <input
            type="number"
            value={store.profile.weight}
            onChange={(e) => handleProfileChange('weight', parseFloat(e.target.value))}
            step="0.1"
          />
        </div>

        <div className="input-group">
          <label>Height (cm)</label>
          <input
            type="number"
            value={store.profile.height}
            onChange={(e) => handleProfileChange('height', parseFloat(e.target.value))}
            step="1"
          />
        </div>

        <div className="input-group">
          <label>Body Fat (%)</label>
          <input
            type="number"
            value={store.profile.body_fat}
            onChange={(e) => handleProfileChange('body_fat', parseFloat(e.target.value))}
            step="0.1"
          />
        </div>

        <div className="input-group">
          <label>Age (years)</label>
          <input
            type="number"
            value={store.profile.age}
            onChange={(e) => handleProfileChange('age', parseInt(e.target.value))}
            step="1"
          />
        </div>

        <div className="input-group">
          <label>Gender</label>
          <div className="gender-toggle">
            <button
              className={`toggle-btn ${store.profile.gender === 'male' ? 'active' : ''}`}
              onClick={() => handleProfileChange('gender', 'male')}
            >
              Male
            </button>
            <button
              className={`toggle-btn ${store.profile.gender === 'female' ? 'active' : ''}`}
              onClick={() => handleProfileChange('gender', 'female')}
            >
              Female
            </button>
          </div>
        </div>
      </div>

      {/* Calculated Goals */}
      <div className="settings-card goals-display">
        <div className="card-title">Calculated Goals</div>

        <div className="goal-row">
          <span>BMR</span>
          <strong>{Math.round(store.calculateBMR())} cal/day</strong>
        </div>

        <div className="goal-row">
          <span>TDEE</span>
          <strong>{goals.tdee} cal/day</strong>
        </div>

        <div className="goal-row">
          <span>Daily Goal</span>
          <strong>{goals.target_calories} cal/day</strong>
        </div>

        <div className="goal-row">
          <span>Protein</span>
          <strong>{goals.target_protein}g</strong>
        </div>

        <div className="goal-row">
          <span>Fat</span>
          <strong>{goals.target_fat}g</strong>
        </div>
      </div>

      {/* Manual Overrides */}
      <div className="settings-card">
        <div className="card-title">Manual Overrides (Optional)</div>

        <div className="input-group">
          <label>Override Calorie Goal</label>
          <input
            type="number"
            value={store.profile.calorie_override || goals.target_calories}
            onChange={(e) => handleProfileChange('calorie_override', parseInt(e.target.value) || undefined)}
            placeholder={`Default: ${goals.target_calories}`}
          />
        </div>

        <div className="input-group">
          <label>Override Protein Goal (g)</label>
          <input
            type="number"
            value={store.profile.protein_override || goals.target_protein}
            onChange={(e) => handleProfileChange('protein_override', parseInt(e.target.value) || undefined)}
            placeholder={`Default: ${goals.target_protein}`}
          />
        </div>

        <div className="input-group">
          <label>Override Fat Goal (g)</label>
          <input
            type="number"
            value={store.profile.fat_override || goals.target_fat}
            onChange={(e) => handleProfileChange('fat_override', parseInt(e.target.value) || undefined)}
            placeholder={`Default: ${goals.target_fat}`}
          />
        </div>
      </div>

      {/* App Info */}
      <div className="settings-card">
        <div className="card-title">About</div>
        <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
          <p>Calorie & Macro Tracker v1.0.0</p>
          <p>A premium iOS-native tracking app built with precision calculations and Apple HIG design standards.</p>
        </div>
      </div>

      <div style={{ height: '40px' }}></div>
    </div>
  )
}
