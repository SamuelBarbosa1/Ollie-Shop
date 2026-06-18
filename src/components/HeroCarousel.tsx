import React, { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Banner } from '../types'
import '../styles/HeroCarousel.css'

interface HeroCarouselProps {
  banners: Banner[]
  onScrollToProducts: () => void
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({ banners, onScrollToProducts }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const timerRef = useRef<any>(null)

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % banners.length)
    }, 5500)
  }

  useEffect(() => {
    resetTimer()
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [banners])

  const handlePrev = () => {
    setActiveIndex(prev => (prev - 1 + banners.length) % banners.length)
    resetTimer()
  }

  const handleNext = () => {
    setActiveIndex(prev => (prev + 1) % banners.length)
    resetTimer()
  }

  return (
    <section className="hero-section">
      <div className="carousel-container">
        {banners.map((banner, idx) => (
          <div key={banner.id} className={`carousel-slide ${idx === activeIndex ? 'active' : ''}`}>
            <picture>
              <source media="(max-width: 768px)" srcSet={banner.mobileImage} />
              <img src={banner.image} className="carousel-image" alt={banner.title} />
            </picture>
            <div className="carousel-overlay"></div>
            <div className="carousel-content">
              <h2>{banner.title}</h2>
              <p>{banner.subtitle}</p>
              <button className="carousel-btn" onClick={onScrollToProducts}>Ver Ofertas</button>
            </div>
          </div>
        ))}

        <button className="carousel-arrow prev" onClick={handlePrev}>
          <ChevronLeft size={24} />
        </button>
        <button className="carousel-arrow next" onClick={handleNext}>
          <ChevronRight size={24} />
        </button>

        <div className="carousel-dots">
          {banners.map((_, idx) => (
            <button
              key={idx}
              className={`carousel-dot ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => {
                setActiveIndex(idx)
                resetTimer()
              }}
            ></button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HeroCarousel
