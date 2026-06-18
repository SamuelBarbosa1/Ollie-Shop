import React from 'react'
import { Heart, X, Trash2 } from 'lucide-react'
import type { Product } from '../types'
import '../styles/WishlistModal.css'

interface WishlistModalProps {
  wishlist: Product[]
  onClose: () => void
  onAddToCart: (p: Product) => void
  onRemove: (p: Product) => void
}

const WishlistModal: React.FC<WishlistModalProps> = ({
  wishlist,
  onClose,
  onAddToCart,
  onRemove
}) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <button className="btn-close-modal" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="checkout-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Heart size={20} fill="var(--danger)" color="var(--danger)" />
          <span>Meus Favoritos</span>
        </div>

        <div className="wishlist-modal-body">
          {wishlist.length === 0 ? (
            <div className="cart-empty" style={{ padding: '40px 0' }}>
              <Heart size={48} className="cart-empty-icon" />
              <h4>Você não tem favoritos</h4>
              <p>Favorite os produtos que você mais gostou para vê-los aqui.</p>
            </div>
          ) : (
            wishlist.map(product => (
              <div key={product.id} className="wishlist-item">
                <img src={product.images[0]} className="cart-item-image" alt={product.name} style={{ width: '60px', height: '60px' }} />
                <div className="wishlist-info">
                  <span className="wishlist-name">{product.name}</span>
                  <span className="wishlist-price">R$ {product.price.toFixed(2)}</span>
                </div>
                <button
                  className="btn-add-cart"
                  style={{ padding: '8px 14px', fontSize: '12px' }}
                  onClick={() => {
                    onAddToCart(product)
                    onRemove(product) // Remove from wishlist after adding to cart
                  }}
                >
                  Carrinho
                </button>
                <button className="btn-remove-item" onClick={() => onRemove(product)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default WishlistModal
