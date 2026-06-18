import React from 'react'
import '../styles/FiltersSidebar.css'

interface FiltersSidebarProps {
  priceRange: { min: string; max: string }
  setPriceRange: React.Dispatch<React.SetStateAction<{ min: string; max: string }>>
  onReset: () => void
}

const FiltersSidebar: React.FC<FiltersSidebarProps> = ({
  priceRange,
  setPriceRange,
  onReset
}) => {
  return (
    <aside className="filters-sidebar">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Filtros</h3>
        <button
          onClick={onReset}
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}
        >
          Limpar Tudo
        </button>
      </div>

      <div className="filter-group">
        <h4 className="filter-title">Faixa de Preço (R$)</h4>
        <div className="price-range-inputs">
          <input
            type="number"
            className="price-range-input"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
          />
          <span style={{ color: 'var(--text-secondary)' }}>-</span>
          <input
            type="number"
            className="price-range-input"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
          />
        </div>
      </div>

      <div className="filter-group">
        <h4 className="filter-title">Frete & Envio</h4>
        <div className="filter-list">
          <label className="filter-checkbox-label">
            <input type="checkbox" className="filter-checkbox" defaultChecked />
            <span>Frete Grátis Ollie-Prime</span>
          </label>
          <label className="filter-checkbox-label">
            <input type="checkbox" className="filter-checkbox" />
            <span>Envio Internacional</span>
          </label>
          <label className="filter-checkbox-label">
            <input type="checkbox" className="filter-checkbox" />
            <span>Estoque no Brasil</span>
          </label>
        </div>
      </div>

      <div className="filter-group">
        <h4 className="filter-title">Condição do Produto</h4>
        <div className="filter-list">
          <label className="filter-checkbox-label">
            <input type="checkbox" className="filter-checkbox" defaultChecked />
            <span>Novo</span>
          </label>
          <label className="filter-checkbox-label">
            <input type="checkbox" className="filter-checkbox" />
            <span>Recondicionado (Outlet)</span>
          </label>
        </div>
      </div>
    </aside>
  )
}

export default FiltersSidebar
