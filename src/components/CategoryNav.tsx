import React from 'react'
import {
  Tv,
  Headphones,
  Camera,
  AudioLines,
  Smartphone,
  MousePointer,
  Printer,
  Cpu,
  Volume2,
  Scissors,
  Watch,
  Package
} from 'lucide-react'
import type { Category } from '../types'
import '../styles/CategoryNav.css'

interface CategoryNavProps {
  categories: Category[]
  activeCategory: string | null
  setActiveCategory: (id: string | null) => void
}

const CategoryNav: React.FC<CategoryNavProps> = ({ categories, activeCategory, setActiveCategory }) => {
  const getIcon = (iconName: string) => {
    const props = { className: 'category-icon' }
    switch (iconName) {
      case 'Tv': return <Tv {...props} />
      case 'Headphones': return <Headphones {...props} />
      case 'Camera': return <Camera {...props} />
      case 'AudioLines': return <AudioLines {...props} />
      case 'Smartphone': return <Smartphone {...props} />
      case 'MousePointer': return <MousePointer {...props} />
      case 'Printer': return <Printer {...props} />
      case 'Cpu': return <Cpu {...props} />
      case 'Refrigerator': return <Volume2 {...props} /> // Fallback speaker
      case 'Volume2': return <Volume2 {...props} />
      case 'Scissors': return <Scissors {...props} />
      case 'Watch': return <Watch {...props} />
      default: return <Package {...props} />
    }
  }

  return (
    <nav className="categories-nav">
      <div className="categories-title">
        <span>Explorar Departamentos</span>
        {activeCategory && (
          <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: '12px' }} onClick={() => setActiveCategory(null)}>Ver Tudo</button>
        )}
      </div>
      <div className="categories-list">
        <div
          className={`category-card ${activeCategory === null ? 'active' : ''}`}
          onClick={() => setActiveCategory(null)}
        >
          <div className="category-icon-wrapper">
            <Package className="category-icon" />
          </div>
          <span className="category-name">Todos</span>
        </div>

        {categories.map(cat => (
          <div
            key={cat.id}
            className={`category-card ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <div className="category-icon-wrapper">
              {getIcon(cat.icon)}
            </div>
            <span className="category-name">{cat.name}</span>
          </div>
        ))}
      </div>
    </nav>
  )
}

export default CategoryNav
