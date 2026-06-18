import React, { useState } from 'react'
import '../styles/LazyImage.css'

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  onClick?: () => void
  style?: React.CSSProperties
}

const LazyImage: React.FC<LazyImageProps> = ({ src, alt, className = '', onClick, style }) => {
  const [loaded, setLoaded] = useState(false)
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', ...style }} onClick={onClick}>
      {!loaded && <div className="skeleton" style={{ position: 'absolute', inset: 0, borderRadius: 'inherit' }} />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`img-lazy-loading ${loaded ? 'img-lazy-loaded' : ''} ${className}`}
        onLoad={() => setLoaded(true)}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </div>
  )
}

export default LazyImage
