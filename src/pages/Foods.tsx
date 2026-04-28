import React, { useState } from 'react'
import { useAppStore } from '../store/appStore'
import './Foods.css'

export const Foods: React.FC = () => {
  const store = useAppStore()
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'protein' | 'calories' | 'rating' | 'alpha'>('recent')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newFood, setNewFood] = useState({ name: '', calories: 0, protein: 0, fat: 0, serving_size: 100, unit: 'g' })

  const filteredFoods = store.foods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))

  const sortedFoods = [...filteredFoods].sort((a, b) => {
    switch (sortBy) {
      case 'protein':
        return b.protein - a.protein
      case 'calories':
        return a.calories - b.calories
      case 'rating':
        return b.rating - a.rating
      case 'alpha':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })

  const handleAddFood = () => {
    if (newFood.name.trim()) {
      store.addFood({
        name: newFood.name,
        calories: newFood.calories,
        protein: newFood.protein,
        fat: newFood.fat,
        serving_size: newFood.serving_size,
        unit: newFood.unit,
      })
      setNewFood({ name: '', calories: 0, protein: 0, fat: 0, serving_size: 100, unit: 'g' })
      setShowAddModal(false)
    }
  }

  return (
    <div className="foods-page">
      {/* Header */}
      <div className="foods-header">
        <h1>Foods</h1>
        <button className="header-add-btn" onClick={() => setShowAddModal(true)}>+</button>
      </div>

      {/* Search & Sort */}
      <div className="search-sort-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search foods..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="sort-menu">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="recent">Most Used</option>
            <option value="protein">Highest Protein</option>
            <option value="calories">Lowest Calories</option>
            <option value="rating">Highest Rated</option>
            <option value="alpha">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Foods List */}
      <div className="foods-list">
        {sortedFoods.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No foods found
          </div>
        ) : (
          sortedFoods.map((food) => (
            <div key={food.id} className="food-item">
              <div className="food-info">
                <div className="food-name">{food.name}</div>
                <div className="food-macros">{food.calories} cal • {food.protein}g P • {food.fat}g F</div>
              </div>
              <div className="food-actions">
                <button
                  className="action-btn log-btn"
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
                  +
                </button>
                <button
                  className="action-btn edit-btn"
                  onClick={() => {
                    // Edit functionality would go here
                  }}
                >
                  ✏️
                </button>
                <button
                  className="action-btn delete-btn"
                  onClick={() => store.deleteFood(food.id)}
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Food Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Food</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Food name"
                value={newFood.name}
                onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
              />
              <input
                type="number"
                placeholder="Calories"
                value={newFood.calories}
                onChange={(e) => setNewFood({ ...newFood, calories: parseFloat(e.target.value) || 0 })}
              />
              <input
                type="number"
                placeholder="Protein (g)"
                value={newFood.protein}
                onChange={(e) => setNewFood({ ...newFood, protein: parseFloat(e.target.value) || 0 })}
              />
              <input
                type="number"
                placeholder="Fat (g)"
                value={newFood.fat}
                onChange={(e) => setNewFood({ ...newFood, fat: parseFloat(e.target.value) || 0 })}
              />
              <input
                type="number"
                placeholder="Serving size"
                value={newFood.serving_size}
                onChange={(e) => setNewFood({ ...newFood, serving_size: parseFloat(e.target.value) || 100 })}
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button className="btn btn-primary" onClick={handleAddFood}>Add</button>
                <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ height: '40px' }}></div>
    </div>
  )
}
