import React, { useState, useEffect } from 'react'
import { Sparkles } from 'lucide-react'
import type { Product } from '../types'
import '../styles/FlashSales.css'

interface FlashSalesProps {
  products: Product[]
  onQuickView: (p: Product) => void
  onAddToCart: (p: Product) => void
}

const FlashSales: React.FC<FlashSalesProps> = ({ products, onQuickView, onAddToCart }) => {
  const [timeLeft, setTimeLeft] = useState({ hours: '04', minutes: '22', seconds: '45' })

  useEffect(() => {
    const target = new Date()
    target.setHours(target.getHours() + 4) // Reset countdown 4h later

    const timer = setInterval(() => {
      const now = new Date()
      const difference = target.getTime() - now.getTime()

      if (difference <= 0) {
        clearInterval(timer)
      } else {
        const hrs = Math.floor(difference / (1000 * 60 * 60))
        const mins = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const secs = Math.floor((difference % (1000 * 60)) / 1000)

        setTimeLeft({
          hours: hrs.toString().padStart(2, '0'),
          minutes: mins.toString().padStart(2, '0'),
          seconds: secs.toString().padStart(2, '0')
        })
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  if (products.length === 0) return null

  // Pegar apenas os 4 primeiros flash deals
  const flashDeals = products.slice(0, 5)

  return (
    <section className="flash-sales-section">
      <div className="flash-sales-header">
        <div className="flash-sales-title">
          <Sparkles className="flash-sales-icon" />
          <span>Ofertas Relâmpago</span>
        </div>
        <div className="timer-wrapper">
          <span>TERMINA EM</span>
          <div className="timer-box">{timeLeft.hours}</div>
          <span>:</span>
          <div className="timer-box">{timeLeft.minutes}</div>
          <span>:</span>
          <div className="timer-box">{timeLeft.seconds}</div>
        </div>
      </div>

      <div className="flash-products-container">
        {flashDeals.map(product => {
          // Determinar mock de vendas restantes (Shopee style)
          const salesRatio = (product.salesCount % 40) + 15
          return (
            <div key={product.id} className="product-card" style={{ color: 'var(--text-primary)' }}>
              <div className="product-image-container" onClick={() => onQuickView(product)} style={{ cursor: 'pointer' }}>
                <span className="badge-discount">-{product.discountPercentage}%</span>
                <img src={product.images[0]} className="product-card-image" alt={product.name} />
              </div>
              <div className="product-info" onClick={() => onQuickView(product)} style={{ cursor: 'pointer', paddingBottom: '8px' }}>
                <div className="product-brand">{product.brand}</div>
                <div className="product-name" style={{ fontSize: '13px', height: '36px' }}>{product.name}</div>
                <div className="product-price-row" style={{ marginTop: '8px' }}>
                  <span className="price-original">R$ {product.originalPrice.toFixed(2)}</span>
                  <span className="price-current" style={{ fontSize: '16px', color: 'var(--danger)' }}>R$ {product.price.toFixed(2)}</span>
                </div>
                {/* Progress bar stock remaining */}
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 'bold' }}>
                    <span>Vendido: {salesRatio}%</span>
                    <span>Restam Poucos!</span>
                  </div>
                  <div style={{ height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', backgroundColor: 'var(--danger)', width: `${salesRatio}%` }}></div>
                  </div>
                </div>
              </div>
              <div className="product-card-footer" style={{ borderTop: 'none', paddingTop: '0' }}>
                <button className="btn-add-cart" onClick={() => onAddToCart(product)} style={{ padding: '8px' }}>
                  Adicionar
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default FlashSales
