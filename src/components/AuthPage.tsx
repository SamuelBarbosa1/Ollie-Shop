import React, { useState } from 'react'
import { ArrowRight, Lock } from 'lucide-react'
import type { UserProfile } from '../types'
import '../styles/AuthPage.css'

interface AuthPageProps {
  onLoginSuccess: (user: UserProfile) => void
  onBack: () => void
}

const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess, onBack }) => {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    if (tab === 'register' && !name) return

    onLoginSuccess({
      name: name || 'Usuário Ollie',
      email: email,
      avatar: '/sampleImage.jpg' // Using local placeholder
    })
  }

  return (
    <div className="auth-container">
      {/* Form Area */}
      <div className="auth-form-side">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '24px', fontWeight: 800 }}>Ollie Shop</h3>
          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={onBack}>Voltar</button>
        </div>

        <div className="auth-tab-row">
          <button className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>
            Entrar
          </button>
          <button className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>
            Criar Conta
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {tab === 'register' && (
            <div className="form-group">
              <label>Nome Completo</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="Ex: João da Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label>Endereço de E-mail</label>
            <input
              type="email"
              required
              className="form-input"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Senha</label>
              {tab === 'login' && <span style={{ fontSize: '11px', color: 'var(--primary)', cursor: 'pointer' }}>Esqueceu?</span>}
            </div>
            <input
              type="password"
              required
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {tab === 'login' && (
            <label className="filter-checkbox-label" style={{ fontSize: '12px' }}>
              <input type="checkbox" className="filter-checkbox" defaultChecked />
              <span>Manter-me conectado neste dispositivo</span>
            </label>
          )}

          <button type="submit" className="btn-checkout" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px' }}>
            <span>{tab === 'login' ? 'Acessar Conta' : 'Registrar e Entrar'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="auth-footer-link">
          Ao prosseguir, você concorda com os <span className="auth-link">Termos de Uso</span> e a <span className="auth-link">Política de Privacidade</span> da Ollie Shop.
        </div>
      </div>

      {/* Media/Visual Area */}
      <div className="auth-image-side">
        <img src="/signin.gif" className="auth-gif" alt="E-Commerce Login Presentation" />
        <div style={{ position: 'absolute', bottom: '24px', left: '24px', right: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <Lock size={12} />
          <span>Seus dados protegidos por criptografia de ponta</span>
        </div>
      </div>
    </div>
  )
}

export default AuthPage
