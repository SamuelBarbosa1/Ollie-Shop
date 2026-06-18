import React from 'react'
import { ShoppingCart, X, Minus, Plus, Trash2, Percent } from 'lucide-react'
import type { CartItem } from '../types'
import '../styles/CartSidebar.css'

interface CartSidebarProps {
  isOpen: boolean
  cart: CartItem[]
  onClose: () => void
  onUpdateQty: (id: string, delta: number) => void
  onRemove: (id: string) => void
  couponCode: string
  setCouponCode: (c: string) => void
  appliedCoupon: { code: string; discount: number; type: 'percent' | 'free_shipping' } | null
  onApplyCoupon: () => void
  onRemoveCoupon: () => void
  totals: { subtotal: number; discount: number; shipping: number; total: number }
  onCheckout: () => void
}

const CartSidebar: React.FC<CartSidebarProps> = ({
  isOpen,
  cart,
  onClose,
  onUpdateQty,
  onRemove,
  couponCode,
  setCouponCode,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  totals,
  onCheckout
}) => {
  return (
    <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}>
      <div className="cart-sidebar" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <div className="cart-title">
            <ShoppingCart size={22} />
            <span>Seu Carrinho</span>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
              ({cart.reduce((acc, item) => acc + item.quantity, 0)} itens)
            </span>
          </div>
          <button className="btn-close-cart" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="cart-items-list">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <ShoppingCart size={64} className="cart-empty-icon" />
              <h4 style={{ fontWeight: 700, fontSize: '18px' }}>Seu carrinho está vazio</h4>
              <p style={{ textAlign: 'center', fontSize: '13px' }}>Navegue pelas categorias e adicione produtos incríveis!</p>
              <button className="btn-secondary" onClick={onClose}>Voltar às compras</button>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="cart-item">
                <img src={item.product.images[0]} className="cart-item-image" alt={item.product.name} />
                <div className="cart-item-details">
                  <h4 className="cart-item-name">{item.product.name}</h4>
                  <span className="cart-item-category">{item.product.brand} | {item.product.category}</span>
                  <div className="cart-item-price-row">
                    <span className="cart-item-price">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="cart-item-qty">
                        <button className="qty-btn" onClick={() => onUpdateQty(item.product.id, -1)}>
                          <Minus size={12} />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => onUpdateQty(item.product.id, 1)}>
                          <Plus size={12} />
                        </button>
                      </div>
                      <button className="btn-remove-item" onClick={() => onRemove(item.product.id)} title="Remover item">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="coupon-section">
              <input
                type="text"
                className="coupon-input"
                placeholder="Cupom (ex: OLLIE10, BLACK20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <button className="btn-apply-coupon" onClick={onApplyCoupon}>Aplicar</button>
            </div>

            {appliedCoupon && (
              <div className="coupon-badge">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Percent size={14} />
                  Cupom {appliedCoupon.code} Ativo
                </span>
                <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={onRemoveCoupon}>
                  <X size={14} />
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>R$ {totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="cart-summary-row" style={{ color: 'var(--success)' }}>
                  <span>Desconto</span>
                  <span>- R$ {totals.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="cart-summary-row">
                <span>Frete</span>
                <span>{totals.shipping === 0 ? 'GRÁTIS' : `R$ ${totals.shipping.toFixed(2)}`}</span>
              </div>
              <div className="cart-summary-row total">
                <span>Total</span>
                <span>R$ {totals.total.toFixed(2)}</span>
              </div>
            </div>

            <button className="btn-checkout" onClick={onCheckout}>
              Finalizar Pedido
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartSidebar
