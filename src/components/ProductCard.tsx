import React from 'react'
import { Heart, Star, ShoppingCart } from 'lucide-react'
import type { Product } from '../types'
import LazyImage from './LazyImage'
import '../styles/ProductCard.css'

interface ProductCardProps {
  product: Product
  isFavorite: boolean
  onToggleWishlist: (p: Product) => void
  onAddToCart: (p: Product) => void
  onQuickView: (p: Product) => void
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  onToggleWishlist,
  onAddToCart,
  onQuickView
}) => {
  return (
    <div className="product-card">
      <div className="product-image-container">
        {product.discountPercentage > 0 && (
          <span className="badge-discount">-{product.discountPercentage}%</span>
        )}
        <button
          className={`btn-wishlist ${isFavorite ? 'active' : ''}`}
          onClick={() => onToggleWishlist(product)}
        >
          <Heart size={16} />
        </button>
        <LazyImage
          src={product.images[0]}
          className="product-card-image"
          alt={product.name}
          onClick={() => onQuickView(product)}
          style={{ cursor: 'pointer', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        />
      </div>

      <div className="product-info" onClick={() => onQuickView(product)} style={{ cursor: 'pointer' }}>
        <span className="product-brand">{product.brand}</span>
        <h3 className="product-name">{product.name}</h3>
        
        <div className="product-rating">
          <Star className="star-icon" />
          <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{product.rating}</span>
          <span>({product.ratingCount})</span>
        </div>

        <div className="product-price-row">
          {product.originalPrice > product.price && (
            <span className="price-original">R$ {product.originalPrice.toFixed(2)}</span>
          )}
          <span className="price-current">R$ {product.price.toFixed(2)}</span>
        </div>
      </div>

      <div className="product-card-footer">
        <button className="btn-add-cart" onClick={() => onAddToCart(product)}>
          <ShoppingCart size={14} />
          Adicionar ao Carrinho
        </button>
      </div>
    </div>
  )
}

export default ProductCard
