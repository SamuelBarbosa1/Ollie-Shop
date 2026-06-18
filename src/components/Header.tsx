import React from 'react'
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Sun,
  Moon,
  LogOut,
  X
} from 'lucide-react'
import type { UserProfile } from '../types'
import '../styles/Header.css'

interface HeaderProps {
  user: UserProfile | null
  cartCount: number
  wishlistCount: number
  searchQuery: string
  setSearchQuery: (q: string) => void
  onOpenCart: () => void
  onOpenWishlist: () => void
  onNavigate: (p: 'home' | 'auth' | 'admin') => void
  isDarkTheme: boolean
  setIsDarkTheme: (d: boolean) => void
  onLogout: () => void
  apiOnline: boolean
}

const Header: React.FC<HeaderProps> = ({
  user,
  cartCount,
  wishlistCount,
  searchQuery,
  setSearchQuery,
  onOpenCart,
  onOpenWishlist,
  onNavigate,
  isDarkTheme,
  setIsDarkTheme,
  onLogout,
  apiOnline: _apiOnline
}) => {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="logo-section" onClick={() => onNavigate('home')}>
          <ShoppingCart className="logo-icon" />
          <span>Ollie Shop</span>
          {/* <span style={{ fontSize: '10px', color: apiOnline ? 'var(--success)' : 'var(--warning)', border: '1px solid currentColor', borderRadius: '4px', padding: '2px 4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {apiOnline ? 'REST API' : 'Static DB'}
          </span> */}
        </div>

        <div className="search-section">
          <Search className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por eletrônicos, geladeiras, relógios inteligentes e muito mais..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
              <X size={18} />
            </button>
          )}
        </div>

        <div className="header-actions">
          <button className="action-btn" onClick={() => setIsDarkTheme(!isDarkTheme)} title="Alternar Tema">
            {isDarkTheme ? <Sun size={22} /> : <Moon size={22} />}
          </button>

          {/* <button className="action-btn" onClick={() => onNavigate('admin')} title="Painel Admin">
            <ShieldCheck size={22} />
          </button> */}

          <button className="action-btn" onClick={onOpenWishlist} title="Lista de Desejos">
            <Heart size={22} />
            {wishlistCount > 0 && <span className="action-badge">{wishlistCount}</span>}
          </button>

          <button className="action-btn" onClick={onOpenCart} title="Carrinho">
            <ShoppingCart size={22} />
            {cartCount > 0 && <span className="action-badge">{cartCount}</span>}
          </button>

          {user ? (
            <div className="user-profile-menu" title="Perfil da Conta">
              <img src={user.avatar} className="user-avatar" alt={user.name} />
              <span style={{ fontSize: '13px', fontWeight: 600 }} className="desktop-only">{user.name.split(' ')[0]}</span>
              <button
                className="action-btn"
                style={{ padding: '2px', marginLeft: '4px' }}
                onClick={(e) => {
                  e.stopPropagation()
                  onLogout()
                }}
                title="Sair"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button className="action-btn" onClick={() => onNavigate('auth')} title="Entrar / Cadastrar" style={{ display: 'flex', gap: '8px', padding: '8px 16px', borderRadius: '20px', backgroundColor: 'var(--bg-tertiary)' }}>
              <User size={18} />
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Entrar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
