import React, { useState } from 'react'
import { X, Star, ShoppingCart, Minus, Plus } from 'lucide-react'
import type { Product } from '../types'
import '../styles/ProductDetailsModal.css'

interface ProductDetailsModalProps {
  product: Product
  onClose: () => void
  onAddToCart: (p: Product, qty: number) => void
}

const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
  onAddToCart
}) => {
  const [activeImgIndex, setActiveImgIndex] = useState(0)
  const [qty, setQty] = useState(1)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '950px' }}>
        <button className="btn-close-modal" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="product-detail-layout">
          {/* Gallery left side */}
          <div className="gallery-container">
            <div className="gallery-main-wrapper">
              <img src={product.images[activeImgIndex]} className="gallery-main-img" alt={product.name} />
            </div>
            {product.images.length > 1 && (
              <div className="gallery-thumbnails">
                {product.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    className={`gallery-thumb ${idx === activeImgIndex ? 'active' : ''}`}
                    onClick={() => setActiveImgIndex(idx)}
                    alt=""
                  />
                ))}
              </div>
            )}
          </div>

          {/* Details right side */}
          <div className="detail-info">
            <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {product.category}
            </span>
            <h2 className="detail-title">{product.name}</h2>

            <div className="detail-rating-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={16}
                    fill={idx < Math.floor(product.rating) ? 'var(--warning)' : 'none'}
                    color="var(--warning)"
                  />
                ))}
                <span style={{ fontWeight: 'bold', marginLeft: '4px' }}>{product.rating}</span>
              </div>
              <span style={{ color: 'var(--text-secondary)' }}>| {product.ratingCount} avaliações</span>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Estoque disponível ({product.stock})</span>
            </div>

            <div className="detail-price-row">
              {product.originalPrice > product.price && (
                <div className="detail-price-original">De: R$ {product.originalPrice.toFixed(2)}</div>
              )}
              <div className="detail-price-current-wrapper">
                <span className="detail-price-current">R$ {product.price.toFixed(2)}</span>
                {product.discountPercentage > 0 && (
                  <span className="detail-discount-pill"> Economize {product.discountPercentage}%</span>
                )}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Ou em até 10x de R$ {(product.price / 10).toFixed(2)} sem juros no cartão.
              </div>
            </div>

            <p className="detail-desc">{product.description}</p>

            <h4 className="specs-title">Especificações Técnicas</h4>
            <table className="specs-table">
              <tbody>
                {Object.entries(product.specifications).map(([key, value]) => (
                  <tr key={key}>
                    <td>{key}</td>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="detail-actions-row">
              <div className="detail-qty">
                <button className="detail-qty-btn" onClick={() => setQty(prev => Math.max(1, prev - 1))}>
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 'bold' }}>{qty}</span>
                <button className="detail-qty-btn" onClick={() => setQty(prev => Math.min(product.stock, prev + 1))}>
                  <Plus size={14} />
                </button>
              </div>

              <button className="btn-detail-add" onClick={() => {
                onAddToCart(product, qty)
                onClose()
              }}>
                <ShoppingCart size={18} />
                Adicionar ao Carrinho
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailsModal
